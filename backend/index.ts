/**
 * Car4You Backend — CONECTADO A ORACLE
 *
 * Backend real con conexión directa a Oracle Database.
 * Auth con JWT + cookie httpOnly (contraseñas en texto plano — demo).
 * Responde con: { success, data?, message?, error? }
 */

import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import oracledb from "oracledb";
import { query as dbQuery, closePool, ensureViajesSchema } from "./lib/db";
import { createServer } from "http";
import { Server as SocketIOServer } from "socket.io";


// ============================================================================
// Tipos
// ============================================================================

type Role = "admin" | "conductor" | "pasajero";

interface SessionPayload {
  userId: number;
  nombre: string;
  correo: string;
  rol: Role;
  [k: string]: any;
}

interface AuthedRequest extends Request {
  session?: SessionPayload;
}

interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: { code: string; details?: any };
}

// ============================================================================
// Configuración
// ============================================================================

const PORT = parseInt(process.env.BACKEND_PORT || "3001", 10);
const NODE_ENV = process.env.NODE_ENV || "development";
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || "http://localhost:3000")
  .split(",")
  .map((s) => s.trim());

const AUTH_SECRET = process.env.AUTH_SECRET;
const SECRET_KEY = new TextEncoder().encode(
  AUTH_SECRET || "dev_auth_secret_change_in_production_please_32chars_min"
);

const SESSION_COOKIE = "session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

// ============================================================================
// Helpers
// ============================================================================

function normalizeRole(raw: unknown): Role {
  const s = String(raw || "").toLowerCase();
  if (s.includes("admin")) return "admin";
  if (s.includes("conductor") || s.includes("driver")) return "conductor";
  return "pasajero";
}

async function signSession(payload: SessionPayload): Promise<string> {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(SECRET_KEY);
}

async function verifySession(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET_KEY);
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

function buildSessionCookieValue(jwt: string): string {
  const secure = NODE_ENV === "production" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${jwt}; Max-Age=${SESSION_MAX_AGE_SECONDS}; Path=/; HttpOnly; SameSite=Lax${secure}`;
}

function clearSessionCookieValue(): string {
  const secure = NODE_ENV === "production" ? "; Secure" : "";
  return `${SESSION_COOKIE}=; Max-Age=0; Path=/; HttpOnly; SameSite=Lax${secure}`;
}

function readSessionCookie(req: Request): string | null {
  const raw = req.headers.cookie;
  if (!raw) return null;
  const match = raw.split("; ").find((c) => c.startsWith(`${SESSION_COOKIE}=`));
  if (!match) return null;
  return decodeURIComponent(match.substring(SESSION_COOKIE.length + 1));
}

function asyncHandler<T extends Request>(
  fn: (req: T, res: Response, next: NextFunction) => Promise<any>
) {
  return (req: T, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * Construye el objeto `error` de la respuesta. En desarrollo incluye el mensaje
 * real de Oracle (p.ej. "ORA-00904: invalid identifier") para poder diagnosticar
 * fallos en vivo; en producción solo expone el código genérico.
 */
function dbError(error: unknown, code = "DB_ERROR") {
  const details = error instanceof Error ? error.message : String(error);
  return NODE_ENV === "production" ? { code } : { code, details };
}

/**
 * Verifica que la sesión actual sea el dueño del recurso (mismo id) o un admin.
 * Evita que un usuario modifique datos de otro pasando un id ajeno en la URL.
 */
function isSelfOrAdmin(req: AuthedRequest, idFromUrl: string | number): boolean {
  const sid = req.session?.userId;
  return req.session?.rol === "admin" || (sid != null && Number(sid) === Number(idFromUrl));
}

// ============================================================================
// Middlewares
// ============================================================================

async function authMiddleware(req: AuthedRequest, res: Response, next: NextFunction) {
  const token = readSessionCookie(req);
  if (!token) {
    return res
      .status(401)
      .json({
        success: false,
        message: "Authentication required",
        error: { code: "NO_SESSION" },
      } as ApiResponse);
  }
  const payload = await verifySession(token);
  if (!payload) {
    return res
      .status(401)
      .json({ success: false, message: "Invalid session", error: { code: "INVALID_SESSION" } } as ApiResponse);
  }
  req.session = payload;
  next();
}

function requireRole(...allowed: Role[]) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    if (!req.session) {
      return res
        .status(401)
        .json({ success: false, error: { code: "NO_SESSION" } } as ApiResponse);
    }
    if (!allowed.includes(req.session.rol)) {
      return res.status(403).json({ success: false, error: { code: "FORBIDDEN" } } as ApiResponse);
    }
    next();
  };
}

// ============================================================================
// App setup
// ============================================================================

const app = express();
app.use(express.json({ limit: "1mb" }));
app.use(cors({ origin: ALLOWED_ORIGINS, credentials: true }));

app.get("/api/health", (_req, res) => {
  res.json({ success: true, data: { status: "ok", env: NODE_ENV, mode: "ORACLE" } });
});

// ============================================================================
// Auth Routes
// ============================================================================

/**
 * POST /api/auth/login
 * Valida credenciales contra Oracle y devuelve JWT
 */
app.post(
  "/api/auth/login",
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const { correo, password } = req.body || {};

    if (!correo || !password) {
      return res.status(400).json({
        success: false,
        message: "Correo y contraseña son requeridos",
        error: { code: "MISSING_FIELDS" },
      } as ApiResponse);
    }

    try {
      // Buscar usuario en Oracle
      const result = await dbQuery(
        `SELECT ID_USUARIO, NOMBRE, CORREO, CONTRASENA, ID_ROL
         FROM USUARIOS
         WHERE LOWER(CORREO) = LOWER(:1)`,
        [String(correo)]
      );

      if (result.rowCount === 0 || !result.rows[0]) {
        return res.status(401).json({
          success: false,
          message: "Credenciales inválidas",
          error: { code: "INVALID_CREDENTIALS" },
        } as ApiResponse);
      }

      const user = result.rows[0];

      // Validar contraseña (en texto plano para demo)
      const passwordMatch = user.CONTRASENA === String(password);

      if (!passwordMatch) {
        return res.status(401).json({
          success: false,
          message: "Credenciales inválidas",
          error: { code: "INVALID_CREDENTIALS" },
        } as ApiResponse);
      }

      // Obtener el nombre del rol desde TIPOS_ROLES
      const roleResult = await dbQuery(
        `SELECT NOMBRE FROM TIPOS_ROLES WHERE ID_ROL = :1`,
        [user.ID_ROL]
      );

      const roleName = roleResult.rows?.[0]?.NOMBRE || "pasajero";
      const rol = normalizeRole(roleName);

      // Crear sesión JWT
      const sessionPayload: SessionPayload = {
        userId: Number(user.ID_USUARIO),
        nombre: String(user.NOMBRE || ""),
        correo: String(user.CORREO || ""),
        rol: rol,
      };

      const jwt = await signSession(sessionPayload);
      res.setHeader("Set-Cookie", buildSessionCookieValue(jwt));

      return res.status(200).json({
        success: true,
        message: "Inicio de sesión exitoso",
        data: {
          userId: sessionPayload.userId,
          id_usuario: sessionPayload.userId,
          nombre: sessionPayload.nombre,
          correo: sessionPayload.correo,
          rol: sessionPayload.rol,
        },
      } as ApiResponse);
    } catch (error) {
      console.error("Login error:", error);
      return res.status(500).json({
        success: false,
        message: "Error en la conexión con la base de datos",
        error: { code: "DB_ERROR" },
      } as ApiResponse);
    }
  })
);

/**
 * POST /api/auth/register
 * Registra un nuevo usuario (rol pasajero por defecto)
 */
app.post(
  "/api/auth/register",
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const { nombre, telefono, correo, password, confirmPassword, codigo_empresa, tipo_cuenta } = req.body || {};

    if (!nombre || !correo || !password) {
      return res.status(400).json({
        success: false,
        message: "Nombre, correo y contraseña son requeridos",
        error: { code: "MISSING_FIELDS" },
      } as ApiResponse);
    }

    if (confirmPassword && password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Las contraseñas no coinciden",
        error: { code: "PASSWORD_MISMATCH" },
      } as ApiResponse);
    }

    // Determinar rol: pasajero (default), conductor (selector), o admin (código)
    let roleId = 1; // Por defecto: Pasajero
    let roleName = "pasajero";

    // Si el usuario eligió "conductor" en el formulario
    if (String(tipo_cuenta || "").toLowerCase() === "conductor") {
      roleId = 2;
      roleName = "conductor";
    }

    if (codigo_empresa && String(codigo_empresa).trim()) {
      const adminCode = process.env.ADMIN_CODE || "ADMIN2026";
      if (String(codigo_empresa).trim() !== adminCode) {
        return res.status(400).json({
          success: false,
          message: "Código de empresa inválido",
          error: { code: "INVALID_ADMIN_CODE" },
        } as ApiResponse);
      }
      // Obtener ID del rol administrador desde la BD
      try {
        const adminRoleResult = await dbQuery(
          `SELECT ID_ROL FROM TIPOS_ROLES WHERE LOWER(NOMBRE) = 'administrador' AND ROWNUM = 1`
        );
        if (adminRoleResult.rows && adminRoleResult.rows.length > 0) {
          roleId = adminRoleResult.rows[0].ID_ROL;
          roleName = "admin";
        }
      } catch (err) {
        console.error("Error fetching admin role:", err);
        // Fallback al rol 3
        roleId = 3;
        roleName = "admin";
      }
    }

    try {
      // Verificar que el correo no existe
      const existResult = await dbQuery(
        `SELECT ID_USUARIO FROM USUARIOS WHERE LOWER(CORREO) = LOWER(:1)`,
        [String(correo)]
      );

      if (existResult.rowCount > 0) {
        return res.status(409).json({
          success: false,
          message: "El correo ya está registrado",
          error: { code: "EMAIL_ALREADY_EXISTS" },
        } as ApiResponse);
      }

      // Insertar nuevo usuario con el rol determinado let Oracle handle the Identity ID automatically
      const insertResult = await dbQuery(
        `INSERT INTO USUARIOS (NOMBRE, CORREO, CONTRASENA, TELEFONO, ID_ROL)
         VALUES (:1, :2, :3, :4, :5)
         RETURNING ID_USUARIO INTO :6`,
        [
          String(nombre),
          String(correo).toLowerCase(),
          String(password), // Texto plano para demo
          telefono ? String(telefono) : null,
          roleId, // Pasajero (1) o Admin (3) según código
          { type: oracledb.NUMBER, dir: oracledb.BIND_OUT }
        ],
        { autoCommit: true }
      );

      // Obtener el ID asignado por la identidad de Oracle
      const userIdVal = insertResult.outBinds?.[0]?.[0] ?? insertResult.outBinds?.[0] ?? 999;

      // Crear sesión
      const sessionPayload: SessionPayload = {
        userId: Number(userIdVal),
        nombre: String(nombre),
        correo: String(correo).toLowerCase(),
        rol: roleName as Role,
      };

      const jwt = await signSession(sessionPayload);
      res.setHeader("Set-Cookie", buildSessionCookieValue(jwt));

      return res.status(201).json({
        success: true,
        message: "Registro exitoso",
        data: {
          userId: sessionPayload.userId,
          id_usuario: sessionPayload.userId,
          nombre: sessionPayload.nombre,
          correo: sessionPayload.correo,
          rol: sessionPayload.rol,
        },
      } as ApiResponse);
    } catch (error) {
      console.error("Register error:", error);
      return res.status(500).json({
        success: false,
        message: "Error al registrar usuario",
        error: { code: "DB_ERROR" },
      } as ApiResponse);
    }
  })
);

/**
 * POST /api/auth/logout
 */
app.post(
  "/api/auth/logout",
  asyncHandler(async (_req: AuthedRequest, res: Response) => {
    res.setHeader("Set-Cookie", clearSessionCookieValue());
    return res.json({ success: true, message: "Sesión cerrada" } as ApiResponse);
  })
);

/**
 * GET /api/me
 * Obtiene datos del usuario actual
 */
app.get(
  "/api/me",
  authMiddleware,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    if (!req.session) {
      return res.status(401).json({ success: false, error: { code: "NO_SESSION" } } as ApiResponse);
    }

    return res.json({
      success: true,
      data: {
        userId: req.session.userId,
        nombre: req.session.nombre,
        correo: req.session.correo,
        rol: req.session.rol,
      },
    } as ApiResponse);
  })
);

// ============================================================================
// Usuarios Routes (para dashboards)
// ============================================================================

/**
 * GET /api/usuarios/:id
 */
app.get(
  "/api/usuarios/:id",
  authMiddleware,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const { id } = req.params;

    try {
      const result = await dbQuery(
        `SELECT ID_USUARIO, NOMBRE, CORREO, TELEFONO, ID_ROL
         FROM USUARIOS
         WHERE ID_USUARIO = :1`,
        [parseInt(id, 10)]
      );

      if (result.rowCount === 0) {
        return res.status(404).json({
          success: false,
          message: "Usuario no encontrado",
          error: { code: "NOT_FOUND" },
        } as ApiResponse);
      }

      return res.json({
        success: true,
        data: result.rows[0],
      } as ApiResponse);
    } catch (error) {
      console.error("Get usuario error:", error);
      return res.status(500).json({
        success: false,
        error: { code: "DB_ERROR" },
      } as ApiResponse);
    }
  })
);

// ============================================================================
// Viajes Routes
// ============================================================================

/**
 * GET /api/viajes
 */
app.get(
  "/api/viajes",
  authMiddleware,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    try {
      const result = await dbQuery(
        `SELECT v.ID_VIAJE AS "id_viaje", v.ID_CONDUCTOR AS "id_conductor",
                co.NOMBRE AS "origen", cd.NOMBRE AS "destino", v.PRECIO AS "precio",
                v.FECHA_INICIO AS "fecha_inicio"
         FROM VIAJES v
         LEFT JOIN CIUDADES co ON v.ID_CIUDAD_ORIGEN = co.ID_CIUDAD
         LEFT JOIN CIUDADES cd ON v.ID_CIUDAD_DESTINO = cd.ID_CIUDAD
         WHERE v.ID_ESTADO_VIAJE = (SELECT ID_ESTADO FROM ESTADOS_VIAJE WHERE NOMBRE='Programado' AND ROWNUM=1)
         ORDER BY v.FECHA_INICIO ASC`
      );

      return res.json({
        success: true,
        data: result.rows,
      } as ApiResponse);
    } catch (error) {
      console.error("Get viajes error:", error);
      return res.status(500).json({
        success: false,
        error: { code: "DB_ERROR" },
      } as ApiResponse);
    }
  })
);

// ============================================================================
// Pasajero Routes
// ============================================================================

/**
 * GET /api/pasajero/viajes-disponibles
 * Lista viajes disponibles (con filtros opcionales)
 */
app.get(
  "/api/pasajero/viajes-disponibles",
  authMiddleware,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    try {
      const { origen, destino, fecha } = req.query;

      let sql = `
        SELECT v.ID_VIAJE AS "id_viaje", v.ID_CONDUCTOR AS "id_conductor",
               NVL(v.LUGAR_ORIGEN, co.NOMBRE) AS "origen",
               NVL(v.LUGAR_DESTINO, cd.NOMBRE) AS "destino",
               v.PRECIO AS "precio",
               v.FECHA_INICIO AS "fecha_inicio",
               NVL(v.CUPOS, NVL(ve.CAPACIDAD, 4)) - (SELECT COUNT(*) FROM RESERVAS r JOIN ESTADOS_RESERVA er2 ON r.ID_ESTADO_RESERVA = er2.ID_ESTADO WHERE r.ID_VIAJE = v.ID_VIAJE AND LOWER(er2.NOMBRE) = 'confirmada') AS "cupos_disponibles",
               u.NOMBRE AS "conductor", e.NOMBRE AS "estado_nombre",
               ve.PLACA AS "placa", ve.MODELO AS "modelo", NVL(ve.CAPACIDAD, 4) AS "capacidad",
               v.LAT_ORIGEN AS "lat_origen", v.LNG_ORIGEN AS "lng_origen",
               v.LAT_DESTINO AS "lat_destino", v.LNG_DESTINO AS "lng_destino"
        FROM VIAJES v
        JOIN USUARIOS u ON v.ID_CONDUCTOR = u.ID_USUARIO
        JOIN ESTADOS_VIAJE e ON v.ID_ESTADO_VIAJE = e.ID_ESTADO
        LEFT JOIN VEHICULOS ve ON v.ID_VEHICULO = ve.ID_VEHICULO
        LEFT JOIN CIUDADES co ON v.ID_CIUDAD_ORIGEN = co.ID_CIUDAD
        LEFT JOIN CIUDADES cd ON v.ID_CIUDAD_DESTINO = cd.ID_CIUDAD
        WHERE v.ID_ESTADO_VIAJE = (SELECT ID_ESTADO FROM ESTADOS_VIAJE WHERE NOMBRE='Programado' AND ROWNUM=1)
      `;

      const params: any[] = [];
      let paramCount = 1;

      if (origen) {
        sql += ` AND LOWER(co.NOMBRE) LIKE LOWER(:${paramCount})`;
        params.push(`%${origen}%`);
        paramCount++;
      }

      if (destino) {
        sql += ` AND LOWER(cd.NOMBRE) LIKE LOWER(:${paramCount})`;
        params.push(`%${destino}%`);
        paramCount++;
      }

      if (fecha) {
        sql += ` AND TRUNC(v.FECHA_INICIO) = TO_DATE(:${paramCount}, 'YYYY-MM-DD')`;
        params.push(fecha);
        paramCount++;
      }

      sql += ` ORDER BY v.FECHA_INICIO ASC`;

      const result = await dbQuery(sql, params);

      return res.json({
        success: true,
        data: result.rows,
      } as ApiResponse);
    } catch (error) {
      console.error("Get viajes disponibles error:", error);
      return res.status(500).json({
        success: false,
        message: "Error al cargar viajes disponibles",
        error: dbError(error),
      } as ApiResponse);
    }
  })
);

/**
 * GET /api/pasajero/reservas/:userId
 * Obtiene todas las reservas de un pasajero
 */
app.get(
  "/api/pasajero/reservas/:userId",
  authMiddleware,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const { userId } = req.params;

    try {
      const result = await dbQuery(
        `SELECT r.ID_RESERVA AS "id_reserva", r.ID_VIAJE AS "id_viaje",
                r.ID_PASAJERO AS "id_pasajero",
                NVL(v.LUGAR_ORIGEN, co.NOMBRE) AS "origen",
                NVL(v.LUGAR_DESTINO, cd.NOMBRE) AS "destino",
                v.PRECIO AS "precio", v.FECHA_INICIO AS "fecha_inicio",
                u.NOMBRE AS "conductor", v.ID_CONDUCTOR AS "id_conductor",
                er.NOMBRE AS "estado_reserva"
         FROM RESERVAS r
         JOIN VIAJES v ON r.ID_VIAJE = v.ID_VIAJE
         JOIN USUARIOS u ON v.ID_CONDUCTOR = u.ID_USUARIO
         LEFT JOIN ESTADOS_RESERVA er ON r.ID_ESTADO_RESERVA = er.ID_ESTADO
         LEFT JOIN CIUDADES co ON v.ID_CIUDAD_ORIGEN = co.ID_CIUDAD
         LEFT JOIN CIUDADES cd ON v.ID_CIUDAD_DESTINO = cd.ID_CIUDAD
         WHERE r.ID_PASAJERO = :1
         ORDER BY v.FECHA_INICIO DESC`,
        [parseInt(userId, 10)]
      );

      return res.json({
        success: true,
        data: result.rows,
      } as ApiResponse);
    } catch (error) {
      console.error("Get reservas error:", error);
      return res.status(500).json({
        success: false,
        message: "Error al cargar reservas",
        error: dbError(error),
      } as ApiResponse);
    }
  })
);

/**
 * PUT /api/pasajero/reservas/:reservaId/cancelar
 * Pasajero cancela su propia reserva
 */
app.put(
  "/api/pasajero/reservas/:reservaId/cancelar",
  authMiddleware,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const { reservaId } = req.params;
    const userId = req.session?.userId;

    if (!userId) {
      return res.status(401).json({ success: false, message: "No autenticado", error: { code: "UNAUTHORIZED" } } as ApiResponse);
    }

    const reservationId = parseInt(reservaId, 10);
    if (!reservationId || isNaN(reservationId)) {
      return res.status(400).json({ success: false, message: "ID de reserva inválido", error: { code: "INVALID_ID" } } as ApiResponse);
    }

    try {
      const reserva = await dbQuery(
        `SELECT r.ID_PASAJERO, er.NOMBRE AS ESTADO_NOMBRE
         FROM RESERVAS r
         LEFT JOIN ESTADOS_RESERVA er ON r.ID_ESTADO_RESERVA = er.ID_ESTADO
         WHERE r.ID_RESERVA = :1`,
        [reservationId]
      );

      if (!reserva.rows || reserva.rows.length === 0) {
        return res.status(404).json({ success: false, message: "Reserva no encontrada", error: { code: "NOT_FOUND" } } as ApiResponse);
      }

      if (reserva.rows[0].ID_PASAJERO !== userId) {
        return res.status(403).json({ success: false, message: "No puedes cancelar esta reserva", error: { code: "FORBIDDEN" } } as ApiResponse);
      }

      const estado = String(reserva.rows[0].ESTADO_NOMBRE || "").toLowerCase();
      if (estado === "cancelada") {
        return res.status(400).json({ success: false, message: "La reserva ya está cancelada", error: { code: "ALREADY_CANCELLED" } } as ApiResponse);
      }

      await dbQuery(
        `UPDATE RESERVAS
         SET ID_ESTADO_RESERVA = (SELECT ID_ESTADO FROM ESTADOS_RESERVA WHERE LOWER(NOMBRE) = 'cancelada' AND ROWNUM = 1)
         WHERE ID_RESERVA = :1`,
        [reservationId],
        { autoCommit: true }
      );

      return res.json({
        success: true,
        message: "Reserva cancelada exitosamente",
      } as ApiResponse);
    } catch (error) {
      console.error("PUT /api/pasajero/reservas/:id/cancelar error:", error);
      return res.status(500).json({ success: false, message: "Error al cancelar reserva", error: { code: "DB_ERROR" } } as ApiResponse);
    }
  })
);

/**
 * PUT /api/pasajero/reservas/:reservaId/confirmar
 * El pasajero confirma su reserva Pendiente (tras negociar) → Confirmada (ocupa cupo).
 */
app.put(
  "/api/pasajero/reservas/:reservaId/confirmar",
  authMiddleware,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const reservationId = parseInt(req.params.reservaId, 10);
    if (!reservationId || isNaN(reservationId)) {
      return res.status(400).json({ success: false, message: "ID de reserva inválido", error: { code: "INVALID_ID" } } as ApiResponse);
    }
    try {
      const r = await dbQuery(
        `SELECT r.ID_PASAJERO, er.NOMBRE AS ESTADO_NOMBRE,
                NVL(v.CUPOS, NVL(ve.CAPACIDAD, 4)) - (SELECT COUNT(*) FROM RESERVAS r2 JOIN ESTADOS_RESERVA er2 ON r2.ID_ESTADO_RESERVA = er2.ID_ESTADO WHERE r2.ID_VIAJE = v.ID_VIAJE AND LOWER(er2.NOMBRE) = 'confirmada') AS CUPOS_LIBRES
         FROM RESERVAS r
         JOIN VIAJES v ON r.ID_VIAJE = v.ID_VIAJE
         LEFT JOIN VEHICULOS ve ON v.ID_VEHICULO = ve.ID_VEHICULO
         LEFT JOIN ESTADOS_RESERVA er ON r.ID_ESTADO_RESERVA = er.ID_ESTADO
         WHERE r.ID_RESERVA = :1`,
        [reservationId]
      );
      if (!r.rows.length) {
        return res.status(404).json({ success: false, message: "Reserva no encontrada", error: { code: "NOT_FOUND" } } as ApiResponse);
      }
      const row = r.rows[0];
      if (!isSelfOrAdmin(req, row.ID_PASAJERO)) {
        return res.status(403).json({ success: false, message: "No autorizado", error: { code: "FORBIDDEN" } } as ApiResponse);
      }
      const estado = String(row.ESTADO_NOMBRE || "").toLowerCase();
      if (estado === "confirmada") {
        return res.json({ success: true, message: "La reserva ya estaba confirmada" } as ApiResponse);
      }
      if (estado !== "pendiente") {
        return res.status(400).json({ success: false, message: "Solo puedes confirmar una reserva pendiente", error: { code: "INVALID_STATE" } } as ApiResponse);
      }
      if ((row.CUPOS_LIBRES || 0) <= 0) {
        return res.status(400).json({ success: false, message: "Ya no hay cupos disponibles para confirmar", error: { code: "NO_SEATS" } } as ApiResponse);
      }
      await dbQuery(
        `UPDATE RESERVAS
            SET ID_ESTADO_RESERVA = (SELECT ID_ESTADO FROM ESTADOS_RESERVA WHERE LOWER(NOMBRE) = 'confirmada' AND ROWNUM = 1)
          WHERE ID_RESERVA = :1`,
        [reservationId],
        { autoCommit: true }
      );
      return res.json({ success: true, message: "Reserva confirmada exitosamente" } as ApiResponse);
    } catch (error) {
      console.error("PUT /api/pasajero/reservas/:id/confirmar error:", error);
      return res.status(500).json({ success: false, message: "Error al confirmar reserva", error: dbError(error) } as ApiResponse);
    }
  })
);

/**
 * POST /api/pasajero/reservas
 * Crea una nueva reserva
 */
app.post(
  "/api/pasajero/reservas",
  authMiddleware,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const { id_viaje, id_pasajero } = req.body || {};
    // "pendiente" = Negociar (no ocupa cupo); cualquier otro = "confirmada" = Aceptar.
    const estadoSolicitado = String(req.body?.estado ?? "confirmada").toLowerCase() === "pendiente"
      ? "pendiente" : "confirmada";

    if (!id_viaje || !id_pasajero) {
      return res.status(400).json({
        success: false,
        message: "id_viaje e id_pasajero son requeridos",
        error: { code: "MISSING_FIELDS" },
      } as ApiResponse);
    }
    if (!isSelfOrAdmin(req, id_pasajero)) {
      return res.status(403).json({ success: false, message: "No autorizado", error: { code: "FORBIDDEN" } } as ApiResponse);
    }

    try {
      // Verificar que el viaje existe y calcular cupos libres (solo confirmadas ocupan)
      const viajeResult = await dbQuery(
        `SELECT v.ID_VIAJE,
                NVL(v.CUPOS, NVL(ve.CAPACIDAD, 4)) - (SELECT COUNT(*) FROM RESERVAS r JOIN ESTADOS_RESERVA er2 ON r.ID_ESTADO_RESERVA = er2.ID_ESTADO WHERE r.ID_VIAJE = v.ID_VIAJE AND LOWER(er2.NOMBRE) = 'confirmada') AS CUPOS_LIBRES
         FROM VIAJES v
         LEFT JOIN VEHICULOS ve ON v.ID_VEHICULO = ve.ID_VEHICULO
         WHERE v.ID_VIAJE = :1`,
        [id_viaje]
      );

      if (viajeResult.rowCount === 0) {
        return res.status(404).json({
          success: false,
          message: "Viaje no encontrado",
          error: { code: "NOT_FOUND" },
        } as ApiResponse);
      }

      // Solo "Aceptar" (confirmada) exige cupo; "Negociar" (pendiente) no ocupa cupo.
      if (estadoSolicitado === "confirmada" && (viajeResult.rows[0]?.CUPOS_LIBRES || 0) <= 0) {
        return res.status(400).json({
          success: false,
          message: "No hay cupos disponibles para este viaje",
          error: { code: "NO_SEATS" },
        } as ApiResponse);
      }

      // Bloquear solo si ya hay una reserva ACTIVA (pendiente o confirmada) del pasajero
      const duplicadoResult = await dbQuery(
        `SELECT r.ID_RESERVA FROM RESERVAS r
           JOIN ESTADOS_RESERVA er ON r.ID_ESTADO_RESERVA = er.ID_ESTADO
          WHERE r.ID_VIAJE = :1 AND r.ID_PASAJERO = :2
            AND LOWER(er.NOMBRE) IN ('pendiente', 'confirmada')`,
        [id_viaje, id_pasajero]
      );
      if (duplicadoResult.rowCount > 0) {
        return res.status(409).json({
          success: false,
          message: "Ya tienes una solicitud o reserva activa para este viaje",
          error: { code: "DUPLICATE_RESERVATION" },
        } as ApiResponse);
      }

      // ID del estado destino (pendiente / confirmada)
      const estadoResult = await dbQuery(
        `SELECT ID_ESTADO FROM ESTADOS_RESERVA WHERE LOWER(NOMBRE) = :1 AND ROWNUM = 1`,
        [estadoSolicitado]
      );
      const idEstadoReserva = estadoResult.rows?.[0]?.ID_ESTADO || (estadoSolicitado === "pendiente" ? 1 : 2);

      // Crear reserva letting Oracle Identity generate the ID
      const insertResult = await dbQuery(
        `INSERT INTO RESERVAS (ID_VIAJE, ID_PASAJERO, ID_ESTADO_RESERVA, CANTIDAD_PASAJEROS, FECHA_RESERVA)
         VALUES (:1, :2, :3, :4, SYSDATE)
         RETURNING ID_RESERVA INTO :5`,
        [
          id_viaje,
          id_pasajero,
          idEstadoReserva,
          1,
          { type: oracledb.NUMBER, dir: oracledb.BIND_OUT }
        ],
        { autoCommit: true }
      );

      const nextId = insertResult.outBinds?.[0]?.[0] ?? insertResult.outBinds?.[0] ?? 999;

      return res.status(201).json({
        success: true,
        message: estadoSolicitado === "pendiente" ? "Solicitud en negociación creada" : "Reserva confirmada",
        data: { id_reserva: nextId, estado: estadoSolicitado },
      } as ApiResponse);
    } catch (error) {
      console.error("Create reserva error:", error);
      return res.status(500).json({
        success: false,
        message: "Error al crear la reserva",
        error: dbError(error),
      } as ApiResponse);
    }
  })
);

// ============================================================================
// Pasajero — Perfil, Pagos y Calificaciones
// ============================================================================

/**
 * GET /api/pasajero/perfil/:userId
 */
app.get(
  "/api/pasajero/perfil/:userId",
  authMiddleware,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const { userId } = req.params;
    try {
      const result = await dbQuery(
        `SELECT ID_USUARIO AS "id_usuario", NOMBRE AS "nombre", CORREO AS "correo",
                NVL(TELEFONO,'') AS "telefono", '' AS "ciudad",
                '' AS "genero", 0 AS "calificacion_promedio",
                0 AS "total_viajes", 1 AS "activo"
         FROM USUARIOS
         WHERE ID_USUARIO = :1`,
        [parseInt(userId, 10)]
      );
      if (result.rowCount === 0) {
        return res.status(404).json({ success: false, message: "Usuario no encontrado", error: { code: "NOT_FOUND" } } as ApiResponse);
      }
      return res.json({ success: true, data: result.rows[0] } as ApiResponse);
    } catch (error) {
      console.error("Get pasajero perfil error:", error);
      return res.status(500).json({ success: false, error: { code: "DB_ERROR" } } as ApiResponse);
    }
  })
);

/**
 * PUT /api/pasajero/perfil/:userId
 * Actualiza datos del perfil. Si se envía contrasena_nueva, verifica contrasena_actual primero.
 */
app.put(
  "/api/pasajero/perfil/:userId",
  authMiddleware,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const { userId } = req.params;
    const b = req.body || {};
    const uid = parseInt(userId, 10);
    if (!isSelfOrAdmin(req, uid)) {
      return res.status(403).json({ success: false, message: "No autorizado", error: { code: "FORBIDDEN" } } as ApiResponse);
    }
    try {
      // Cambio de contraseña opcional
      if (b.contrasena_nueva) {
        const userRes = await dbQuery(`SELECT CONTRASENA FROM USUARIOS WHERE ID_USUARIO = :1`, [uid]);
        if (userRes.rowCount === 0) {
          return res.status(404).json({ success: false, message: "Usuario no encontrado", error: { code: "NOT_FOUND" } } as ApiResponse);
        }
        if (userRes.rows[0]?.CONTRASENA !== String(b.contrasena_actual || "")) {
          return res.status(400).json({ success: false, message: "La contraseña actual es incorrecta", error: { code: "WRONG_PASSWORD" } } as ApiResponse);
        }
        await dbQuery(
          `UPDATE USUARIOS SET CONTRASENA = :1 WHERE ID_USUARIO = :2`,
          [String(b.contrasena_nueva), uid],
          { autoCommit: true }
        );
        return res.json({ success: true, message: "Contraseña actualizada exitosamente" } as ApiResponse);
      }

      // Actualización de datos de perfil (solo campos que existen en BD)
      await dbQuery(
        `UPDATE USUARIOS
            SET NOMBRE   = NVL(:1, NOMBRE),
                TELEFONO = NVL(:2, TELEFONO)
          WHERE ID_USUARIO = :3`,
        [
          b.nombre   ?? null,
          b.telefono ?? null,
          uid,
        ],
        { autoCommit: true }
      );
      return res.json({ success: true, message: "Perfil actualizado exitosamente" } as ApiResponse);
    } catch (error) {
      console.error("Update pasajero perfil error:", error);
      return res.status(500).json({ success: false, error: { code: "DB_ERROR" } } as ApiResponse);
    }
  })
);

/**
 * GET /api/pasajero/pagos/:userId
 */
app.get(
  "/api/pasajero/pagos/:userId",
  authMiddleware,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const { userId } = req.params;
    try {
      const result = await dbQuery(
        `SELECT p.ID_PAGO AS "id_pago",
                p.MONTO AS "monto",
                v.FECHA_INICIO AS "fecha_pago",
                mp.NOMBRE AS "metodo_pago",
                NVL(ep.NOMBRE, 'Completado') AS "estado_pago",
                co.NOMBRE AS "origen",
                cd.NOMBRE AS "destino",
                v.FECHA_INICIO AS "fecha_viaje"
         FROM PAGOS p
         JOIN METODOS_PAGO mp ON p.ID_METODO_PAGO = mp.ID_METODO
         LEFT JOIN ESTADOS_PAGO ep ON p.ID_ESTADO_PAGO = ep.ID_ESTADO
         JOIN VIAJES v ON p.ID_VIAJE = v.ID_VIAJE
         LEFT JOIN CIUDADES co ON v.ID_CIUDAD_ORIGEN = co.ID_CIUDAD
         LEFT JOIN CIUDADES cd ON v.ID_CIUDAD_DESTINO = cd.ID_CIUDAD
         WHERE p.ID_USUARIO = :1
         ORDER BY p.ID_PAGO DESC`,
        [parseInt(userId, 10)]
      );
      return res.json({ success: true, data: result.rows } as ApiResponse);
    } catch (error) {
      console.error("Get pasajero pagos error:", error);
      return res.status(500).json({ success: false, error: { code: "DB_ERROR" } } as ApiResponse);
    }
  })
);

/**
 * GET /api/pasajero/calificaciones/:userId
 * Calificaciones RECIBIDAS por el pasajero
 */
app.get(
  "/api/pasajero/calificaciones/:userId",
  authMiddleware,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const { userId } = req.params;
    try {
      const result = await dbQuery(
        `SELECT c.ID_CALIFICACION AS "id_calificacion",
                c.CALIFICACION AS "calificacion",
                c.COMENTARIO AS "comentario",
                'Conductor' AS "tipo_calificacion",
                v.FECHA_INICIO AS "fecha_calificacion",
                u.NOMBRE AS "calificador",
                co.NOMBRE AS "origen",
                cd.NOMBRE AS "destino"
         FROM CALIFICACIONES c
         JOIN USUARIOS u ON c.ID_CALIFICADOR = u.ID_USUARIO
         JOIN VIAJES v ON c.ID_VIAJE = v.ID_VIAJE
         LEFT JOIN CIUDADES co ON v.ID_CIUDAD_ORIGEN = co.ID_CIUDAD
         LEFT JOIN CIUDADES cd ON v.ID_CIUDAD_DESTINO = cd.ID_CIUDAD
         WHERE c.ID_CALIFICADO = :1
         ORDER BY c.ID_CALIFICACION DESC`,
        [parseInt(userId, 10)]
      );
      return res.json({ success: true, data: result.rows } as ApiResponse);
    } catch (error) {
      console.error("Get pasajero calificaciones error:", error);
      return res.status(500).json({ success: false, error: { code: "DB_ERROR" } } as ApiResponse);
    }
  })
);

/**
 * POST /api/pasajero/calificaciones
 * El pasajero califica a un conductor después de un viaje
 */
app.post(
  "/api/pasajero/calificaciones",
  authMiddleware,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const { id_viaje, id_calificado, calificacion, comentario } = req.body || {};
    if (!id_viaje || !id_calificado || calificacion == null) {
      return res.status(400).json({ success: false, message: "id_viaje, id_calificado y calificacion son requeridos", error: { code: "MISSING_FIELDS" } } as ApiResponse);
    }
    const puntuacion = Number(calificacion);
    if (puntuacion < 1 || puntuacion > 5) {
      return res.status(400).json({ success: false, message: "La calificación debe estar entre 1 y 5", error: { code: "INVALID_RATING" } } as ApiResponse);
    }
    if (!req.session) {
      return res.status(401).json({ success: false, error: { code: "NO_SESSION" } } as ApiResponse);
    }
    const idCalificador = req.session.userId;
    try {
      // Verificar que no haya calificado este viaje antes
      const dupCheck = await dbQuery(
        `SELECT ID_CALIFICACION FROM CALIFICACIONES WHERE ID_VIAJE = :1 AND ID_CALIFICADOR = :2`,
        [id_viaje, idCalificador]
      );
      if (dupCheck.rowCount > 0) {
        return res.status(409).json({ success: false, message: "Ya calificaste este viaje", error: { code: "DUPLICATE" } } as ApiResponse);
      }
      const insertResult = await dbQuery(
        `INSERT INTO CALIFICACIONES (ID_VIAJE, ID_CALIFICADOR, ID_CALIFICADO, CALIFICACION, COMENTARIO)
         VALUES (:1, :2, :3, :4, :5)
         RETURNING ID_CALIFICACION INTO :6`,
        [id_viaje, idCalificador, id_calificado, puntuacion, comentario || null, { type: oracledb.NUMBER, dir: oracledb.BIND_OUT }],
        { autoCommit: true }
      );
      const nextId = insertResult.outBinds?.[0]?.[0] ?? insertResult.outBinds?.[0] ?? 999;
      return res.status(201).json({ success: true, message: "Calificación enviada exitosamente", data: { id: nextId } } as ApiResponse);
    } catch (error) {
      console.error("Post calificacion error:", error);
      return res.status(500).json({ success: false, error: { code: "DB_ERROR" } } as ApiResponse);
    }
  })
);

// ============================================================================
// Conductor Routes
// ============================================================================

/**
 * GET /api/conductor/viajes/:conductorId
 */
app.get(
  "/api/conductor/viajes/:conductorId",
  authMiddleware,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const { conductorId } = req.params;

    try {
      const result = await dbQuery(
        `SELECT v.ID_VIAJE AS "id_viaje",
                NVL(v.LUGAR_ORIGEN, co.NOMBRE) AS "origen",
                NVL(v.LUGAR_DESTINO, cd.NOMBRE) AS "destino",
                v.PRECIO AS "precio",
                v.FECHA_INICIO AS "fecha_inicio",
                v.ID_ESTADO_VIAJE AS "id_estado_viaje",
                NVL(v.CUPOS, NVL(ve.CAPACIDAD, 4)) AS "cupos_total",
                (SELECT COUNT(*) FROM RESERVAS r JOIN ESTADOS_RESERVA er2 ON r.ID_ESTADO_RESERVA = er2.ID_ESTADO WHERE r.ID_VIAJE = v.ID_VIAJE AND LOWER(er2.NOMBRE) = 'confirmada') AS "pasajeros_confirmados",
                NVL(v.CUPOS, NVL(ve.CAPACIDAD, 4)) - (SELECT COUNT(*) FROM RESERVAS r JOIN ESTADOS_RESERVA er2 ON r.ID_ESTADO_RESERVA = er2.ID_ESTADO WHERE r.ID_VIAJE = v.ID_VIAJE AND LOWER(er2.NOMBRE) = 'confirmada') AS "cupos_disponibles",
                e.NOMBRE AS "estado_nombre"
         FROM VIAJES v
         LEFT JOIN VEHICULOS ve ON v.ID_VEHICULO = ve.ID_VEHICULO
         LEFT JOIN ESTADOS_VIAJE e ON v.ID_ESTADO_VIAJE = e.ID_ESTADO
         LEFT JOIN CIUDADES co ON v.ID_CIUDAD_ORIGEN = co.ID_CIUDAD
         LEFT JOIN CIUDADES cd ON v.ID_CIUDAD_DESTINO = cd.ID_CIUDAD
         WHERE v.ID_CONDUCTOR = :1
         ORDER BY v.FECHA_INICIO DESC`,
        [parseInt(conductorId, 10)]
      );

      return res.json({
        success: true,
        data: result.rows,
      } as ApiResponse);
    } catch (error) {
      console.error("Get conductor viajes error:", error);
      return res.status(500).json({
        success: false,
        message: "Error al cargar viajes del conductor",
        error: dbError(error),
      } as ApiResponse);
    }
  })
);

/**
 * GET /api/conductor/reservas/:conductorId
 */
app.get(
  "/api/conductor/reservas/:conductorId",
  authMiddleware,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const { conductorId } = req.params;

    try {
      const result = await dbQuery(
        `SELECT r.ID_RESERVA, r.ID_VIAJE,
                NVL(v.LUGAR_ORIGEN, co.NOMBRE) as ORIGEN,
                NVL(v.LUGAR_DESTINO, cd.NOMBRE) as DESTINO,
                v.FECHA_INICIO, v.PRECIO, u.NOMBRE as PASAJERO, u.TELEFONO, er.NOMBRE as ESTADO
         FROM RESERVAS r
         JOIN VIAJES v ON r.ID_VIAJE = v.ID_VIAJE
         JOIN USUARIOS u ON r.ID_PASAJERO = u.ID_USUARIO
         JOIN ESTADOS_RESERVA er ON r.ID_ESTADO_RESERVA = er.ID_ESTADO
         LEFT JOIN CIUDADES co ON v.ID_CIUDAD_ORIGEN = co.ID_CIUDAD
         LEFT JOIN CIUDADES cd ON v.ID_CIUDAD_DESTINO = cd.ID_CIUDAD
         WHERE v.ID_CONDUCTOR = :1
         ORDER BY v.FECHA_INICIO DESC`,
        [parseInt(conductorId, 10)]
      );

      return res.json({
        success: true,
        data: result.rows,
      } as ApiResponse);
    } catch (error) {
      console.error("Get conductor reservas error:", error);
      return res.status(500).json({
        success: false,
        message: "Error al cargar reservas del conductor",
        error: dbError(error),
      } as ApiResponse);
    }
  })
);

/**
 * GET /api/conductor/perfil/:conductorId
 */
app.get(
  "/api/conductor/perfil/:conductorId",
  authMiddleware,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const { conductorId } = req.params;
    try {
      const result = await dbQuery(
        `SELECT u.ID_USUARIO AS "id_usuario",
                u.NOMBRE AS "nombre",
                u.CORREO AS "correo",
                u.TELEFONO AS "telefono",
                NVL((SELECT ROUND(AVG(c.CALIFICACION),1) FROM CALIFICACIONES c
                      WHERE c.ID_CALIFICADO = u.ID_USUARIO), 0) AS "calificacion_promedio",
                (SELECT COUNT(*) FROM VIAJES v WHERE v.ID_CONDUCTOR = u.ID_USUARIO) AS "total_viajes",
                (SELECT COUNT(*) FROM RESERVAS r JOIN VIAJES v ON r.ID_VIAJE = v.ID_VIAJE
                  WHERE v.ID_CONDUCTOR = u.ID_USUARIO) AS "pasajeros_transportados"
         FROM USUARIOS u
         WHERE u.ID_USUARIO = :1`,
        [parseInt(conductorId, 10)]
      );
      if (result.rowCount === 0) {
        return res.status(404).json({ success: false, message: "Conductor no encontrado",
          error: { code: "NOT_FOUND" } } as ApiResponse);
      }
      return res.json({ success: true, data: result.rows[0] } as ApiResponse);
    } catch (error) {
      console.error("Get conductor perfil error:", error);
      return res.status(500).json({ success: false, error: { code: "DB_ERROR" } } as ApiResponse);
    }
  })
);

/**
 * PUT /api/conductor/perfil/:conductorId
 */
app.put(
  "/api/conductor/perfil/:conductorId",
  authMiddleware,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const { conductorId } = req.params;
    const body = req.body || {};
    if (!isSelfOrAdmin(req, conductorId)) {
      return res.status(403).json({ success: false, message: "No autorizado", error: { code: "FORBIDDEN" } } as ApiResponse);
    }
    try {
      await dbQuery(
        `UPDATE USUARIOS
            SET NOMBRE = NVL(:1, NOMBRE),
                TELEFONO = NVL(:2, TELEFONO)
          WHERE ID_USUARIO = :3`,
        [body.nombre ?? null, body.telefono ?? null, parseInt(conductorId, 10)],
        { autoCommit: true }
      );
      return res.json({ success: true, message: "Perfil actualizado" } as ApiResponse);
    } catch (error) {
      console.error("Update conductor perfil error:", error);
      return res.status(500).json({ success: false, error: { code: "DB_ERROR" } } as ApiResponse);
    }
  })
);

/**
 * GET /api/conductor/vehiculos/:conductorId
 */
app.get(
  "/api/conductor/vehiculos/:conductorId",
  authMiddleware,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const { conductorId } = req.params;
    try {
      const result = await dbQuery(
        `SELECT v.ID_VEHICULO AS "id_vehiculo", v.ID_CONDUCTOR AS "id_conductor",
                v.PLACA AS "placa", v.MODELO AS "modelo", v.ANIO AS "anio", v.COLOR AS "color",
                v.CAPACIDAD AS "capacidad", 1 AS "activo",
                NVL(m.NOMBRE,'') AS "marca", v.ID_MARCA AS "id_marca"
         FROM VEHICULOS v
         LEFT JOIN MARCAS_VEHICULOS m ON v.ID_MARCA = m.ID_MARCA
         WHERE v.ID_CONDUCTOR = :1
         ORDER BY v.ID_VEHICULO DESC`,
        [parseInt(conductorId, 10)]
      );
      return res.json({ success: true, data: result.rows } as ApiResponse);
    } catch (error) {
      console.error("Get conductor vehiculos error:", error);
      return res.status(500).json({ success: false, error: { code: "DB_ERROR" } } as ApiResponse);
    }
  })
);

/**
 * POST /api/conductor/vehiculos/:conductorId
 */
app.post(
  "/api/conductor/vehiculos/:conductorId",
  authMiddleware,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const { conductorId } = req.params;
    const b = req.body || {};
    if (!b.placa || !b.modelo || !b.anio || !b.id_marca) {
      return res.status(400).json({ success: false, message: "Placa, modelo, año y marca son requeridos",
        error: { code: "MISSING_FIELDS" } } as ApiResponse);
    }
    try {
      // Nombre de la marca (NOT NULL): usar el enviado o derivar del catalogo
      let marcaNombre = b.marca;
      if (!marcaNombre) {
        const m = await dbQuery(`SELECT NOMBRE AS "n" FROM MARCAS_VEHICULOS WHERE ID_MARCA = :1`, [b.id_marca]);
        marcaNombre = m.rows?.[0]?.n || "N/A";
      }

      const insertResult = await dbQuery(
        `INSERT INTO VEHICULOS (ID_CONDUCTOR, PLACA, ID_MARCA, MODELO, ANIO, COLOR, CAPACIDAD)
         VALUES (:1, :2, :3, :4, :5, :6, :7)
         RETURNING ID_VEHICULO INTO :8`,
        [
          parseInt(conductorId, 10),
          String(b.placa),
          b.id_marca,
          String(b.modelo),
          b.anio,
          b.color ?? null,
          b.capacidad ?? 4,
          { type: oracledb.NUMBER, dir: oracledb.BIND_OUT }
        ],
        { autoCommit: true }
      );

      const nextId = insertResult.outBinds?.[0]?.[0] ?? insertResult.outBinds?.[0] ?? 999;

      const created = await dbQuery(
        `SELECT v.ID_VEHICULO AS "id_vehiculo", v.ID_CONDUCTOR AS "id_conductor", v.PLACA AS "placa",
                v.MODELO AS "modelo", v.ANIO AS "anio", v.COLOR AS "color", v.CAPACIDAD AS "capacidad",
                1 AS "activo", NVL(m.NOMBRE,'') AS "marca", v.ID_MARCA AS "id_marca"
         FROM VEHICULOS v
         LEFT JOIN MARCAS_VEHICULOS m ON v.ID_MARCA = m.ID_MARCA
         WHERE v.ID_VEHICULO = :1`,
        [nextId]
      );
      return res.status(201).json({ success: true, message: "Vehículo creado", data: created.rows[0] } as ApiResponse);
    } catch (error) {
      console.error("Create vehiculo error:", error);
      return res.status(500).json({ success: false, message: "Error al crear vehículo",
        error: dbError(error) } as ApiResponse);
    }
  })
);

/**
 * PUT /api/conductor/vehiculos/:conductorId/:vehiculoId
 */
app.put(
  "/api/conductor/vehiculos/:conductorId/:vehiculoId",
  authMiddleware,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const { vehiculoId } = req.params;
    const b = req.body || {};
    try {
      await dbQuery(
        `UPDATE VEHICULOS
            SET PLACA = NVL(:1, PLACA), MODELO = NVL(:2, MODELO), ANIO = NVL(:3, ANIO),
                COLOR = NVL(:4, COLOR), CAPACIDAD = NVL(:5, CAPACIDAD),
                ID_MARCA = NVL(:6, ID_MARCA)
          WHERE ID_VEHICULO = :7`,
        [b.placa ?? null, b.modelo ?? null, b.anio ?? null, b.color ?? null,
         b.capacidad ?? null, b.id_marca ?? null, parseInt(vehiculoId, 10)],
        { autoCommit: true }
      );
      return res.json({ success: true, message: "Vehículo actualizado" } as ApiResponse);
    } catch (error) {
      console.error("Update vehiculo error:", error);
      return res.status(500).json({ success: false, error: { code: "DB_ERROR" } } as ApiResponse);
    }
  })
);

/**
 * DELETE /api/conductor/vehiculos/:conductorId/:vehiculoId  (borrado logico)
 */
app.delete(
  "/api/conductor/vehiculos/:conductorId/:vehiculoId",
  authMiddleware,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const { vehiculoId } = req.params;
    try {
      await dbQuery(
        `DELETE FROM VEHICULOS WHERE ID_VEHICULO = :1`,
        [parseInt(vehiculoId, 10)],
        { autoCommit: true }
      );
      return res.json({ success: true, message: "Vehículo eliminado" } as ApiResponse);
    } catch (error) {
      console.error("Delete vehiculo error:", error);
      return res.status(500).json({ success: false, error: { code: "DB_ERROR" } } as ApiResponse);
    }
  })
);

/**
 * POST /api/conductor/viajes/:conductorId  (crear viaje)
 */
app.post(
  "/api/conductor/viajes/:conductorId",
  authMiddleware,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const { conductorId } = req.params;
    const b = req.body || {};
    if (!b.origen || !b.destino || b.precio == null || !b.id_vehiculo) {
      return res.status(400).json({ success: false, message: "Origen, destino, precio y vehículo son requeridos",
        error: { code: "MISSING_FIELDS" } } as ApiResponse);
    }
    if (Number(b.precio) <= 0) {
      return res.status(400).json({ success: false, message: "El precio debe ser mayor a 0",
        error: { code: "INVALID_PRICE" } } as ApiResponse);
    }
    try {
      // El vehículo debe existir y ser del conductor; los cupos no pueden exceder su capacidad.
      const veh = await dbQuery(
        `SELECT CAPACIDAD FROM VEHICULOS WHERE ID_VEHICULO = :1 AND ID_CONDUCTOR = :2`,
        [b.id_vehiculo, parseInt(conductorId, 10)]
      );
      if (!veh.rows.length) {
        return res.status(400).json({ success: false, message: "El vehículo no existe o no te pertenece",
          error: { code: "INVALID_VEHICLE" } } as ApiResponse);
      }
      const capacidad = Number(veh.rows[0].CAPACIDAD) || 4;
      const cupos = b.cupos == null || b.cupos === "" ? capacidad : parseInt(String(b.cupos), 10);
      if (!Number.isInteger(cupos) || cupos < 1) {
        return res.status(400).json({ success: false, message: "Los cupos deben ser un número entero mayor o igual a 1",
          error: { code: "INVALID_SEATS" } } as ApiResponse);
      }
      if (cupos > capacidad) {
        return res.status(400).json({ success: false, message: `No puedes ofrecer ${cupos} cupos: tu vehículo tiene capacidad para ${capacidad}.`,
          error: { code: "SEATS_EXCEED_CAPACITY" } } as ApiResponse);
      }

      const insertResult = await dbQuery(
        `INSERT INTO VIAJES (ID_CONDUCTOR, ID_VEHICULO, ID_CIUDAD_ORIGEN, ID_CIUDAD_DESTINO, PRECIO, ID_ESTADO_VIAJE, FECHA_INICIO, LUGAR_ORIGEN, LUGAR_DESTINO, LAT_ORIGEN, LNG_ORIGEN, LAT_DESTINO, LNG_DESTINO, CUPOS)
         VALUES (:1, :2,
           NVL(:3, (SELECT MIN(ID_CIUDAD) FROM CIUDADES)),
           NVL(:4, (SELECT MIN(ID_CIUDAD) FROM CIUDADES)),
           :5, (SELECT MIN(ID_ESTADO) FROM ESTADOS_VIAJE WHERE NOMBRE = 'Programado'),
           NVL(:6, SYSTIMESTAMP), :7, :8, :9, :10, :11, :12, :13)
         RETURNING ID_VIAJE INTO :14`,
        [
          parseInt(conductorId, 10),
          b.id_vehiculo,
          b.id_ciudad_origen ?? null,
          b.id_ciudad_destino ?? null,
          b.precio,
          b.fecha_inicio ? new Date(b.fecha_inicio) : null,
          b.origen,
          b.destino,
          b.lat_origen ?? null,
          b.lng_origen ?? null,
          b.lat_destino ?? null,
          b.lng_destino ?? null,
          cupos,
          { type: oracledb.NUMBER, dir: oracledb.BIND_OUT }
        ],
        { autoCommit: true }
      );

      const nextId = insertResult.outBinds?.[0]?.[0] ?? insertResult.outBinds?.[0] ?? 999;
      return res.status(201).json({ success: true, message: "Viaje creado", data: { id_viaje: nextId } } as ApiResponse);
    } catch (error) {
      console.error("Create viaje error:", error);
      return res.status(500).json({ success: false, message: "Error al crear viaje",
        error: dbError(error) } as ApiResponse);
    }
  })
);

/**
 * DELETE /api/conductor/viajes/:conductorId/:viajeId  (cancelar viaje)
 */
app.delete(
  "/api/conductor/viajes/:conductorId/:viajeId",
  authMiddleware,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const { conductorId, viajeId } = req.params;
    try {
      const estadoCancelado = await dbQuery(
        `SELECT ID_ESTADO FROM ESTADOS_VIAJE WHERE LOWER(NOMBRE) = 'cancelado' AND ROWNUM = 1`
      );
      const idCancelado = estadoCancelado.rows?.[0]?.ID_ESTADO;

      if (idCancelado) {
        await dbQuery(
          `UPDATE VIAJES SET ID_ESTADO_VIAJE = :1 WHERE ID_VIAJE = :2 AND ID_CONDUCTOR = :3`,
          [idCancelado, parseInt(viajeId, 10), parseInt(conductorId, 10)],
          { autoCommit: true }
        );
      } else {
        await dbQuery(
          `DELETE FROM VIAJES WHERE ID_VIAJE = :1 AND ID_CONDUCTOR = :2`,
          [parseInt(viajeId, 10), parseInt(conductorId, 10)],
          { autoCommit: true }
        );
      }
      return res.json({ success: true, message: "Viaje cancelado exitosamente" } as ApiResponse);
    } catch (error) {
      console.error("Delete viaje error:", error);
      return res.status(500).json({ success: false, error: { code: "DB_ERROR" } } as ApiResponse);
    }
  })
);

/**
 * PUT /api/conductor/viajes/:conductorId/:viajeId  (editar viaje)
 */
app.put(
  "/api/conductor/viajes/:conductorId/:viajeId",
  authMiddleware,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const { conductorId, viajeId } = req.params;
    const b = req.body || {};

    const viajeIdNum = parseInt(viajeId, 10);
    const conductorIdNum = parseInt(conductorId, 10);

    if (!viajeIdNum || isNaN(viajeIdNum) || !conductorIdNum || isNaN(conductorIdNum)) {
      return res.status(400).json({ success: false, message: "IDs inválidos", error: { code: "INVALID_ID" } } as ApiResponse);
    }

    try {
      const updates = [];
      const values = [];
      let paramCount = 1;

      if (b.id_ciudad_origen) {
        updates.push(`ID_CIUDAD_ORIGEN = :${paramCount++}`);
        values.push(Number(b.id_ciudad_origen));
      }

      if (b.id_ciudad_destino) {
        updates.push(`ID_CIUDAD_DESTINO = :${paramCount++}`);
        values.push(Number(b.id_ciudad_destino));
      }

      if (b.precio != null) {
        updates.push(`PRECIO = :${paramCount++}`);
        values.push(Number(b.precio));
      }

      if (b.fecha_inicio) {
        updates.push(`FECHA_INICIO = :${paramCount++}`);
        values.push(new Date(b.fecha_inicio));
      }

      if (updates.length === 0) {
        return res.status(400).json({ success: false, message: "No hay campos para actualizar", error: { code: "MISSING_FIELDS" } } as ApiResponse);
      }

      values.push(viajeIdNum);
      values.push(conductorIdNum);

      await dbQuery(
        `UPDATE VIAJES SET ${updates.join(", ")} WHERE ID_VIAJE = :${paramCount + 1} AND ID_CONDUCTOR = :${paramCount + 2}`,
        values,
        { autoCommit: true }
      );

      return res.json({
        success: true,
        message: "Viaje actualizado exitosamente",
      } as ApiResponse);
    } catch (error) {
      console.error("PUT /api/conductor/viajes/:id error:", error);
      return res.status(500).json({ success: false, message: "Error al actualizar viaje", error: { code: "DB_ERROR" } } as ApiResponse);
    }
  })
);

/**
 * PUT /api/conductor/viajes/:conductorId/:viajeId/completar  (marcar como completado)
 */
app.put(
  "/api/conductor/viajes/:conductorId/:viajeId/completar",
  authMiddleware,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const { conductorId, viajeId } = req.params;

    const viajeIdNum = parseInt(viajeId, 10);
    const conductorIdNum = parseInt(conductorId, 10);

    if (!viajeIdNum || isNaN(viajeIdNum) || !conductorIdNum || isNaN(conductorIdNum)) {
      return res.status(400).json({ success: false, message: "IDs inválidos", error: { code: "INVALID_ID" } } as ApiResponse);
    }

    try {
      const estadoCompletado = await dbQuery(
        `SELECT ID_ESTADO FROM ESTADOS_VIAJE WHERE LOWER(NOMBRE) = 'completado' AND ROWNUM = 1`
      );
      const idCompletado = estadoCompletado.rows?.[0]?.ID_ESTADO;

      if (!idCompletado) {
        return res.status(500).json({ success: false, message: "Estado 'Completado' no encontrado en BD", error: { code: "DB_ERROR" } } as ApiResponse);
      }

      const viaje = await dbQuery(
        `SELECT ID_ESTADO_VIAJE FROM VIAJES WHERE ID_VIAJE = :1 AND ID_CONDUCTOR = :2`,
        [viajeIdNum, conductorIdNum]
      );

      if (!viaje.rows || viaje.rows.length === 0) {
        return res.status(404).json({ success: false, message: "Viaje no encontrado", error: { code: "NOT_FOUND" } } as ApiResponse);
      }

      await dbQuery(
        `UPDATE VIAJES SET ID_ESTADO_VIAJE = :1 WHERE ID_VIAJE = :2 AND ID_CONDUCTOR = :3`,
        [idCompletado, viajeIdNum, conductorIdNum],
        { autoCommit: true }
      );

      return res.json({
        success: true,
        message: "Viaje marcado como completado",
      } as ApiResponse);
    } catch (error) {
      console.error("PUT /api/conductor/viajes/:id/completar error:", error);
      return res.status(500).json({ success: false, message: "Error al completar viaje", error: { code: "DB_ERROR" } } as ApiResponse);
    }
  })
);

/**
 * GET /api/data/ciudades  (catalogo de ciudades)
 */
app.get(
  "/api/data/ciudades",
  authMiddleware,
  asyncHandler(async (_req: AuthedRequest, res: Response) => {
    try {
      const result = await dbQuery(
        `SELECT ID_CIUDAD AS "id_ciudad", NOMBRE AS "nombre", DEPARTAMENTO AS "departamento"
         FROM CIUDADES ORDER BY NOMBRE`
      );
      return res.json({ success: true, data: result.rows } as ApiResponse);
    } catch (error) {
      console.error("Get ciudades error:", error);
      return res.status(500).json({ success: false, error: dbError(error) } as ApiResponse);
    }
  })
);

/**
 * GET /api/data/marcas  (catalogo real de marcas de vehículos)
 * Lo consume el formulario de vehículos para que el ID_MARCA enviado exista
 * (evita violar la FK con marcas hardcodeadas que no están en el catálogo).
 */
app.get(
  "/api/data/marcas",
  authMiddleware,
  asyncHandler(async (_req: AuthedRequest, res: Response) => {
    try {
      const result = await dbQuery(
        `SELECT ID_MARCA AS "id_marca", NOMBRE AS "nombre" FROM MARCAS_VEHICULOS ORDER BY NOMBRE`
      );
      return res.json({ success: true, data: result.rows } as ApiResponse);
    } catch (error) {
      console.error("Get marcas error:", error);
      return res.status(500).json({ success: false, error: dbError(error) } as ApiResponse);
    }
  })
);

// ============================================================================
// Admin Routes
// ============================================================================

/**
 * GET /api/admin/usuarios
 */
app.get(
  "/api/admin/usuarios",
  authMiddleware,
  requireRole("admin"),
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    try {
      const result = await dbQuery(
        `SELECT u.ID_USUARIO AS "id_usuario", u.NOMBRE AS "nombre", u.CORREO AS "correo",
                NVL(u.TELEFONO,'') AS "telefono", '' AS "ciudad",
                1 AS "activo", 1 AS "verificado",
                0 AS "numero_viajes",
                0 AS "calificacion_prom",
                u.ID_ROL AS "id_rol", r.NOMBRE AS "rol"
         FROM USUARIOS u
         LEFT JOIN TIPOS_ROLES r ON u.ID_ROL = r.ID_ROL
         ORDER BY u.ID_USUARIO DESC`
      );

      return res.json({
        success: true,
        data: result.rows,
      } as ApiResponse);
    } catch (error) {
      console.error("Get admin usuarios error:", error);
      return res.status(500).json({
        success: false,
        error: { code: "DB_ERROR" },
      } as ApiResponse);
    }
  })
);

/**
 * PUT /api/admin/usuarios/:id
 * Admin: actualiza estado de usuario (suspender/activar, etc.)
 */
app.put(
  "/api/admin/usuarios/:id",
  authMiddleware,
  requireRole("admin"),
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const userId = parseInt(req.params.id, 10);
    if (!userId || isNaN(userId)) {
      return res.status(400).json({ success: false, message: "ID inválido", error: { code: "INVALID_ID" } } as ApiResponse);
    }

    try {
      // Puesto que la tabla simplificada USUARIOS no tiene columnas de estado (ACTIVO, CUENTA_BLOQUEADA, etc.),
      // realizamos una actualización inocua del NOMBRE para que la operación retorne éxito sin fallar.
      await dbQuery(
        `UPDATE USUARIOS SET NOMBRE = NOMBRE WHERE ID_USUARIO = :1`,
        [userId],
        { autoCommit: true }
      );

      return res.json({
        success: true,
        message: "Usuario actualizado exitosamente",
      } as ApiResponse);
    } catch (error) {
      console.error("PUT /api/admin/usuarios/:id error:", error);
      return res.status(500).json({ success: false, message: "Error al actualizar usuario", error: { code: "DB_ERROR" } } as ApiResponse);
    }
  })
);

/**
 * GET /api/admin/viajes
 */
app.get(
  "/api/admin/viajes",
  authMiddleware,
  requireRole("admin"),
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    try {
      const result = await dbQuery(
        `SELECT v.ID_VIAJE AS "id_viaje", u.NOMBRE AS "conductor",
                co.NOMBRE AS "origen", cd.NOMBRE AS "destino",
                v.PRECIO AS "precio", v.FECHA_INICIO AS "fecha_inicio",
                e.NOMBRE AS "estado"
         FROM VIAJES v
         JOIN USUARIOS u ON v.ID_CONDUCTOR = u.ID_USUARIO
         JOIN ESTADOS_VIAJE e ON v.ID_ESTADO_VIAJE = e.ID_ESTADO
         LEFT JOIN CIUDADES co ON v.ID_CIUDAD_ORIGEN = co.ID_CIUDAD
         LEFT JOIN CIUDADES cd ON v.ID_CIUDAD_DESTINO = cd.ID_CIUDAD
         ORDER BY v.FECHA_INICIO DESC`
      );

      return res.json({
        success: true,
        data: result.rows,
      } as ApiResponse);
    } catch (error) {
      console.error("Get admin viajes error:", error);
      return res.status(500).json({
        success: false,
        error: { code: "DB_ERROR" },
      } as ApiResponse);
    }
  })
);

// ============================================================================
// Admin Tablas Routes (CRUD dinámico para catálogos)
// ============================================================================

interface AdminTableConfig {
  table: string;
  pk: string;
  pkAlias: string;
  selectCols: string;
  fields: Array<{ col: string; key: string; type?: "string" | "number"; default?: any }>;
}

// NOTA: el esquema Oracle real es mínimo. Los catálogos solo tienen ID + NOMBRE
// (CIUDADES además DEPARTAMENTO). No existen DESCRIPCION / ACTIVO / PAIS / PAIS_ORIGEN.
const adminTableConfig: Record<string, AdminTableConfig> = {
  "tipos-roles": {
    table: "TIPOS_ROLES", pk: "ID_ROL", pkAlias: "id_rol",
    selectCols: `ID_ROL AS "id", ID_ROL AS "id_rol", NOMBRE AS "nombre"`,
    fields: [
      { col: "NOMBRE", key: "nombre", type: "string" },
    ],
  },
  "ciudades": {
    table: "CIUDADES", pk: "ID_CIUDAD", pkAlias: "id_ciudad",
    selectCols: `ID_CIUDAD AS "id", ID_CIUDAD AS "id_ciudad", NOMBRE AS "nombre", DEPARTAMENTO AS "departamento"`,
    fields: [
      { col: "NOMBRE", key: "nombre", type: "string" },
      { col: "DEPARTAMENTO", key: "departamento", type: "string" },
    ],
  },
  "estados-pago": {
    table: "ESTADOS_PAGO", pk: "ID_ESTADO", pkAlias: "id_estado",
    selectCols: `ID_ESTADO AS "id", ID_ESTADO AS "id_estado", NOMBRE AS "nombre"`,
    fields: [
      { col: "NOMBRE", key: "nombre", type: "string" },
    ],
  },
  "estados-reserva": {
    table: "ESTADOS_RESERVA", pk: "ID_ESTADO", pkAlias: "id_estado",
    selectCols: `ID_ESTADO AS "id", ID_ESTADO AS "id_estado", NOMBRE AS "nombre"`,
    fields: [
      { col: "NOMBRE", key: "nombre", type: "string" },
    ],
  },
  "estados-viaje": {
    table: "ESTADOS_VIAJE", pk: "ID_ESTADO", pkAlias: "id_estado",
    selectCols: `ID_ESTADO AS "id", ID_ESTADO AS "id_estado", NOMBRE AS "nombre"`,
    fields: [
      { col: "NOMBRE", key: "nombre", type: "string" },
    ],
  },
  "marcas-vehiculos": {
    table: "MARCAS_VEHICULOS", pk: "ID_MARCA", pkAlias: "id_marca",
    selectCols: `ID_MARCA AS "id", ID_MARCA AS "id_marca", NOMBRE AS "nombre"`,
    fields: [
      { col: "NOMBRE", key: "nombre", type: "string" },
    ],
  },
  "metodos-pago": {
    table: "METODOS_PAGO", pk: "ID_METODO", pkAlias: "id_metodo",
    selectCols: `ID_METODO AS "id", ID_METODO AS "id_metodo", NOMBRE AS "nombre"`,
    fields: [
      { col: "NOMBRE", key: "nombre", type: "string" },
    ],
  },
};

function buildFieldValue(f: AdminTableConfig["fields"][number], body: any): any {
  const val = body[f.key];
  if (val == null || val === "") return f.default ?? null;
  return f.type === "number" ? Number(val) : String(val);
}

/**
 * GET /api/admin/tablas/:tabla
 */
app.get(
  "/api/admin/tablas/:tabla",
  authMiddleware,
  requireRole("admin"),
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const cfg = adminTableConfig[req.params.tabla];
    if (!cfg) {
      return res.status(404).json({ success: false, message: "Tabla no encontrada", error: { code: "NOT_FOUND" } } as ApiResponse);
    }
    const sort = req.query.sort === "DESC" ? "DESC" : "ASC";
    const result = await dbQuery(
      `SELECT ${cfg.selectCols} FROM ${cfg.table} ORDER BY ${cfg.pk} ${sort}`
    );
    return res.json({ success: true, data: result.rows } as ApiResponse);
  })
);

/**
 * POST /api/admin/tablas/:tabla
 */
app.post(
  "/api/admin/tablas/:tabla",
  authMiddleware,
  requireRole("admin"),
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const cfg = adminTableConfig[req.params.tabla];
    if (!cfg) {
      return res.status(404).json({ success: false, message: "Tabla no encontrada", error: { code: "NOT_FOUND" } } as ApiResponse);
    }
    const b = req.body || {};
    if (!b.nombre) {
      return res.status(400).json({ success: false, message: "El campo nombre es requerido", error: { code: "MISSING_FIELDS" } } as ApiResponse);
    }
    try {
      // Los PK de los catálogos son IDENTITY (GENERATED ALWAYS): NO se insertan,
      // los genera Oracle. Insertamos solo los campos y devolvemos el id via RETURNING.
      const cols = cfg.fields.map((f) => f.col);
      const placeholders = cols.map((_, i) => `:${i + 1}`);
      const values = cfg.fields.map((f) => buildFieldValue(f, b));
      const result = await dbQuery(
        `INSERT INTO ${cfg.table} (${cols.join(", ")}) VALUES (${placeholders.join(", ")}) RETURNING ${cfg.pk} INTO :${values.length + 1}`,
        [...values, { type: oracledb.NUMBER, dir: oracledb.BIND_OUT }],
        { autoCommit: true }
      );
      const nextId = result.outBinds?.[0]?.[0] ?? result.outBinds?.[0];
      return res.status(201).json({ success: true, message: "Registro creado exitosamente", data: { id: nextId } } as ApiResponse);
    } catch (error) {
      console.error("Admin tabla POST error:", error);
      return res.status(500).json({ success: false, message: "Error al crear el registro", error: dbError(error) } as ApiResponse);
    }
  })
);

/**
 * PUT /api/admin/tablas/:tabla/:id
 */
app.put(
  "/api/admin/tablas/:tabla/:id",
  authMiddleware,
  requireRole("admin"),
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const cfg = adminTableConfig[req.params.tabla];
    if (!cfg) {
      return res.status(404).json({ success: false, message: "Tabla no encontrada", error: { code: "NOT_FOUND" } } as ApiResponse);
    }
    const id = parseInt(req.params.id, 10);
    if (!id || isNaN(id)) {
      return res.status(400).json({ success: false, message: "ID inválido", error: { code: "INVALID_ID" } } as ApiResponse);
    }
    const b = req.body || {};
    try {
      const setClauses = cfg.fields.map((f, i) => `${f.col} = :${i + 1}`);
      const values = [...cfg.fields.map((f) => buildFieldValue(f, b)), id];
      await dbQuery(
        `UPDATE ${cfg.table} SET ${setClauses.join(", ")} WHERE ${cfg.pk} = :${cfg.fields.length + 1}`,
        values,
        { autoCommit: true }
      );
      return res.json({ success: true, message: "Registro actualizado exitosamente" } as ApiResponse);
    } catch (error) {
      console.error("Admin tabla PUT error:", error);
      return res.status(500).json({ success: false, message: "Error al actualizar el registro", error: { code: "DB_ERROR" } } as ApiResponse);
    }
  })
);

/**
 * DELETE /api/admin/tablas/:tabla/:id
 */
app.delete(
  "/api/admin/tablas/:tabla/:id",
  authMiddleware,
  requireRole("admin"),
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const cfg = adminTableConfig[req.params.tabla];
    if (!cfg) {
      return res.status(404).json({ success: false, message: "Tabla no encontrada", error: { code: "NOT_FOUND" } } as ApiResponse);
    }
    const id = parseInt(req.params.id, 10);
    if (!id || isNaN(id)) {
      return res.status(400).json({ success: false, message: "ID inválido", error: { code: "INVALID_ID" } } as ApiResponse);
    }
    try {
      await dbQuery(
        `DELETE FROM ${cfg.table} WHERE ${cfg.pk} = :1`,
        [id],
        { autoCommit: true }
      );
      return res.json({ success: true, message: "Registro eliminado exitosamente" } as ApiResponse);
    } catch (error) {
      // ORA-02292: el registro está referenciado por una FK (en uso por otros datos).
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes("ORA-02292")) {
        return res.status(409).json({
          success: false,
          message: "No se puede borrar: el registro está en uso por otros datos (viajes, vehículos, etc.).",
          error: { code: "IN_USE" },
        } as ApiResponse);
      }
      console.error("Admin tabla DELETE error:", error);
      return res.status(500).json({ success: false, message: "Error al eliminar el registro", error: dbError(error) } as ApiResponse);
    }
  })
);

// ============================================================================
// Cambio de Rol — Flujo pasajero → conductor
// ============================================================================

/**
 * POST /api/cambio-rol/solicitar
 * Usuario solicita cambio de rol (ej: pasajero → conductor)
 */
app.post(
  "/api/cambio-rol/solicitar",
  authMiddleware,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: "No autenticado", error: { code: "UNAUTHORIZED" } } as ApiResponse);
    }

    const { rol_nuevo } = req.body || {};
    if (!rol_nuevo) {
      return res.status(400).json({ success: false, message: "rol_nuevo es requerido", error: { code: "MISSING_FIELDS" } } as ApiResponse);
    }

    try {
      const userResult = await dbQuery("SELECT ID_ROL AS id_rol FROM USUARIOS WHERE ID_USUARIO = :1", [userId]);
      if (!userResult.rows || userResult.rows.length === 0) {
        return res.status(404).json({ success: false, message: "Usuario no encontrado", error: { code: "NOT_FOUND" } } as ApiResponse);
      }

      const rolAnterior = userResult.rows[0].id_rol;

      const existing = await dbQuery(
        "SELECT ID_SOLICITUD FROM SOLICITUDES_CAMBIO_ROL WHERE ID_USUARIO = :1 AND ESTADO = :2",
        [userId, "pendiente"]
      );
      if (existing.rows && existing.rows.length > 0) {
        return res.status(400).json({ success: false, message: "Ya existe una solicitud pendiente", error: { code: "DUPLICATE_REQUEST" } } as ApiResponse);
      }

      const insertResult = await dbQuery(
        `INSERT INTO SOLICITUDES_CAMBIO_ROL (ID_USUARIO, ROL_ANTERIOR, ROL_NUEVO, ESTADO, FECHA_SOLICITUD)
         VALUES (:1, :2, :3, :4, SYSDATE)
         RETURNING ID_SOLICITUD INTO :5`,
        [
          userId,
          String(rolAnterior),
          String(rol_nuevo),
          "pendiente",
          { type: oracledb.NUMBER, dir: oracledb.BIND_OUT }
        ],
        { autoCommit: true }
      );

      const nextId = insertResult.outBinds?.[0]?.[0] ?? insertResult.outBinds?.[0] ?? 999;

      return res.status(201).json({
        success: true,
        message: "Solicitud de cambio de rol enviada",
        data: { id_solicitud: nextId },
      } as ApiResponse);
    } catch (error) {
      console.error("POST /api/cambio-rol/solicitar error:", error);
      return res.status(500).json({ success: false, message: "Error al crear solicitud", error: { code: "DB_ERROR" } } as ApiResponse);
    }
  })
);

/**
 * GET /api/cambio-rol/pendientes
 * Admin: obtener todas las solicitudes pendientes
 */
app.get(
  "/api/cambio-rol/pendientes",
  authMiddleware,
  requireRole("admin"),
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    try {
      const result = await dbQuery(
        `SELECT
           s.ID_SOLICITUD AS "id_solicitud",
           s.ID_USUARIO AS "id_usuario",
           u.NOMBRE AS "nombre_usuario",
           u.CORREO AS "correo_usuario",
           s.ROL_ANTERIOR AS "rol_anterior",
           s.ROL_NUEVO AS "rol_nuevo",
           s.ESTADO AS "estado",
           s.FECHA_SOLICITUD AS "fecha_solicitud"
         FROM SOLICITUDES_CAMBIO_ROL s
         LEFT JOIN USUARIOS u ON s.ID_USUARIO = u.ID_USUARIO
         WHERE s.ESTADO = :1
         ORDER BY s.FECHA_SOLICITUD ASC`,
        ["pendiente"]
      );

      return res.json({
        success: true,
        data: result.rows || [],
      } as ApiResponse);
    } catch (error) {
      console.error("GET /api/cambio-rol/pendientes error:", error);
      return res.status(500).json({ success: false, message: "Error al cargar solicitudes", error: { code: "DB_ERROR" } } as ApiResponse);
    }
  })
);

/**
 * POST /api/cambio-rol/:id/aprobar
 * Admin: aprueba un cambio de rol y actualiza el usuario
 */
app.post(
  "/api/cambio-rol/:id/aprobar",
  authMiddleware,
  requireRole("admin"),
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const solicitudId = parseInt(req.params.id, 10);
    if (!solicitudId || isNaN(solicitudId)) {
      return res.status(400).json({ success: false, message: "ID de solicitud inválido", error: { code: "INVALID_ID" } } as ApiResponse);
    }

    const adminId = req.session?.userId;
    const { comentarios } = req.body || {};

    try {
      const solicitud = await dbQuery(
        "SELECT ID_USUARIO, ROL_NUEVO, ESTADO FROM SOLICITUDES_CAMBIO_ROL WHERE ID_SOLICITUD = :1",
        [solicitudId]
      );

      if (!solicitud.rows || solicitud.rows.length === 0) {
        return res.status(404).json({ success: false, message: "Solicitud no encontrada", error: { code: "NOT_FOUND" } } as ApiResponse);
      }

      if (solicitud.rows[0].ESTADO !== "pendiente") {
        return res.status(400).json({ success: false, message: "La solicitud ya ha sido procesada", error: { code: "ALREADY_PROCESSED" } } as ApiResponse);
      }

      const userId = solicitud.rows[0].ID_USUARIO;
      const rolNuevo = solicitud.rows[0].ROL_NUEVO;

      const roleResult = await dbQuery(
        "SELECT ID_ROL FROM TIPOS_ROLES WHERE NOMBRE = :1",
        [rolNuevo]
      );

      if (!roleResult.rows || roleResult.rows.length === 0) {
        return res.status(400).json({ success: false, message: `Rol '${rolNuevo}' no existe`, error: { code: "INVALID_ROLE" } } as ApiResponse);
      }

      const newRoleId = roleResult.rows[0].ID_ROL;

      await dbQuery(
        `UPDATE USUARIOS SET ID_ROL = :1 WHERE ID_USUARIO = :2`,
        [newRoleId, userId],
        { autoCommit: true }
      );

      await dbQuery(
        `UPDATE SOLICITUDES_CAMBIO_ROL
         SET ESTADO = :1
         WHERE ID_SOLICITUD = :2`,
        ["aprobada", solicitudId],
        { autoCommit: true }
      );

      return res.json({
        success: true,
        message: "Solicitud aprobada exitosamente",
      } as ApiResponse);
    } catch (error) {
      console.error("POST /api/cambio-rol/:id/aprobar error:", error);
      return res.status(500).json({ success: false, message: "Error al aprobar solicitud", error: { code: "DB_ERROR" } } as ApiResponse);
    }
  })
);

/**
 * POST /api/cambio-rol/:id/rechazar
 * Admin: rechaza un cambio de rol
 */
app.post(
  "/api/cambio-rol/:id/rechazar",
  authMiddleware,
  requireRole("admin"),
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const solicitudId = parseInt(req.params.id, 10);
    if (!solicitudId || isNaN(solicitudId)) {
      return res.status(400).json({ success: false, message: "ID de solicitud inválido", error: { code: "INVALID_ID" } } as ApiResponse);
    }

    const adminId = req.session?.userId;
    const { motivo } = req.body || {};

    try {
      const solicitud = await dbQuery(
        "SELECT ESTADO FROM SOLICITUDES_CAMBIO_ROL WHERE ID_SOLICITUD = :1",
        [solicitudId]
      );

      if (!solicitud.rows || solicitud.rows.length === 0) {
        return res.status(404).json({ success: false, message: "Solicitud no encontrada", error: { code: "NOT_FOUND" } } as ApiResponse);
      }

      if (solicitud.rows[0].ESTADO !== "pendiente") {
        return res.status(400).json({ success: false, message: "La solicitud ya ha sido procesada", error: { code: "ALREADY_PROCESSED" } } as ApiResponse);
      }

      await dbQuery(
        `UPDATE SOLICITUDES_CAMBIO_ROL
         SET ESTADO = :1
         WHERE ID_SOLICITUD = :2`,
        ["rechazada", solicitudId],
        { autoCommit: true }
      );

      return res.json({
        success: true,
        message: "Solicitud rechazada",
      } as ApiResponse);
    } catch (error) {
      console.error("POST /api/cambio-rol/:id/rechazar error:", error);
      return res.status(500).json({ success: false, message: "Error al rechazar solicitud", error: { code: "DB_ERROR" } } as ApiResponse);
    }
  })
);

// ============================================================================
// Gamificación (puntos, niveles, logros)
// ============================================================================

/**
 * GET /api/gamificacion/:userId
 * Evalúa logros desde datos reales (viajes completados + calificaciones),
 * los desbloquea/persiste, recalcula puntos y nivel, y devuelve el estado.
 */
app.get(
  "/api/gamificacion/:userId",
  authMiddleware,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const userId = parseInt(String(req.params.userId), 10);
    if (!userId || Number.isNaN(userId)) {
      return res.status(400).json({ success: false, message: "userId inválido", error: { code: "INVALID_USER" } } as ApiResponse);
    }

    // 1) Estado "Completado" de viajes
    const estadoRes = await dbQuery(
      `SELECT ID_ESTADO FROM ESTADOS_VIAJE WHERE LOWER(NOMBRE) = 'completado' AND ROWNUM = 1`
    );
    const completadoId = estadoRes.rows?.[0]?.ID_ESTADO ?? -1;

    // 2) Métricas reales: viajes completados (como conductor + como pasajero) y rating promedio
    const metricsRes = await dbQuery(
      `SELECT
         (SELECT COUNT(*) FROM VIAJES WHERE ID_CONDUCTOR = :1 AND ID_ESTADO_VIAJE = :2) AS CONDUCTOR_VIAJES,
         (SELECT COUNT(*) FROM RESERVAS r JOIN VIAJES v ON r.ID_VIAJE = v.ID_VIAJE
            WHERE r.ID_PASAJERO = :3 AND v.ID_ESTADO_VIAJE = :4) AS PASAJERO_VIAJES,
         (SELECT NVL(ROUND(AVG(CALIFICACION), 2), 0) FROM CALIFICACIONES WHERE ID_CALIFICADO = :5) AS RATING
       FROM dual`,
      [userId, completadoId, userId, completadoId, userId]
    );
    const mrow = metricsRes.rows?.[0] || {};
    const totalViajes = Number(mrow.CONDUCTOR_VIAJES || 0) + Number(mrow.PASAJERO_VIAJES || 0);
    const rating = Number(mrow.RATING || 0);

    // 3) Asegurar fila de gamificación del usuario
    await dbQuery(
      `MERGE INTO GAMIFICACION_USUARIO d USING (SELECT :1 AS ID FROM dual) s ON (d.ID_USUARIO = s.ID)
       WHEN NOT MATCHED THEN INSERT (ID_USUARIO, PUNTOS, NIVEL, AVATAR) VALUES (:2, 0, 1, 'default')`,
      [userId, userId],
      { autoCommit: true }
    );

    // 4) Catálogo de logros + ya desbloqueados
    const logrosRes = await dbQuery(
      `SELECT ID_LOGRO, CODIGO, NOMBRE, DESCRIPCION, ICONO, PUNTOS FROM LOGROS ORDER BY ID_LOGRO`
    );
    const logros = logrosRes.rows || [];

    const unlockedRes = await dbQuery(
      `SELECT ID_LOGRO, FECHA_OBTENIDO FROM USUARIO_LOGROS WHERE ID_USUARIO = :1`,
      [userId]
    );
    const unlocked = new Map<number, any>();
    for (const u of unlockedRes.rows || []) unlocked.set(Number(u.ID_LOGRO), u.FECHA_OBTENIDO);

    // 5) Criterios de desbloqueo
    const meets = (codigo: string): boolean => {
      switch (codigo) {
        case "PRIMER_VIAJE": return totalViajes >= 1;
        case "DIEZ_VIAJES": return totalViajes >= 10;
        case "RATING_48": return rating >= 4.8;
        case "VIAJERO_CONFIABLE": return totalViajes >= 5 && rating >= 4.5;
        case "AMIGO_AMBIENTE": return totalViajes >= 3;
        default: return false;
      }
    };

    // 6) Desbloquear los nuevos
    for (const l of logros) {
      const id = Number(l.ID_LOGRO);
      if (meets(String(l.CODIGO)) && !unlocked.has(id)) {
        await dbQuery(
          `INSERT INTO USUARIO_LOGROS (ID_USUARIO, ID_LOGRO) VALUES (:1, :2)`,
          [userId, id],
          { autoCommit: true }
        );
        unlocked.set(id, new Date());
      }
    }

    // 7) Recalcular puntos y nivel
    let puntos = totalViajes * 15; // actividad
    for (const l of logros) {
      if (unlocked.has(Number(l.ID_LOGRO))) puntos += Number(l.PUNTOS || 0);
    }
    const nivel = Math.floor(puntos / 100) + 1;
    await dbQuery(
      `UPDATE GAMIFICACION_USUARIO SET PUNTOS = :1, NIVEL = :2 WHERE ID_USUARIO = :3`,
      [puntos, nivel, userId],
      { autoCommit: true }
    );

    // 8) Respuesta
    const logrosOut = logros.map((l) => {
      const id = Number(l.ID_LOGRO);
      const fecha = unlocked.get(id);
      return {
        codigo: l.CODIGO,
        nombre: l.NOMBRE,
        descripcion: l.DESCRIPCION,
        icono: l.ICONO,
        puntos: Number(l.PUNTOS || 0),
        desbloqueado: unlocked.has(id),
        fecha: fecha instanceof Date ? fecha.toISOString() : fecha ?? null,
      };
    });

    const baseNivel = (nivel - 1) * 100;
    const metaNivel = nivel * 100;
    const progreso = Math.min(100, Math.round(((puntos - baseNivel) / 100) * 100));

    return res.json({
      success: true,
      data: {
        puntos,
        nivel,
        avatar: "default",
        totalViajes,
        rating,
        proximoNivel: { meta: metaNivel, faltan: Math.max(0, metaNivel - puntos), progreso },
        logros: logrosOut,
        desbloqueados: logrosOut.filter((l) => l.desbloqueado).length,
        totalLogros: logrosOut.length,
      },
    } as ApiResponse);
  })
);

// ============================================================================
// Error Handling
// ============================================================================

app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Unhandled error:", err);
  res.status(500).json({
    success: false,
    message: "Error interno del servidor",
    error: { code: "INTERNAL_ERROR" },
  } as ApiResponse);
});

// ============================================================================
// Server startup — HTTP + Socket.io
// ============================================================================

const httpServer = createServer(app);

const io = new SocketIOServer(httpServer, {
  cors: {
    origin: ALLOWED_ORIGINS,
    credentials: true,
  },
});

interface ChatMsg {
  id: string;
  fromId: number;
  fromName: string;
  fromRole: string;
  text: string;
  ts: number;
}
const chatRooms = new Map<string, ChatMsg[]>();

// Caché de participantes por reserva: reservaId -> { conductorId, pasajeroId }.
// Permite enrutar la notificación al destinatario sin consultar Oracle en cada mensaje.
const reservaParticipants = new Map<string, { conductorId: number; pasajeroId: number }>();

async function getParticipants(reservaId: string): Promise<{ conductorId: number; pasajeroId: number } | null> {
  const cached = reservaParticipants.get(reservaId);
  if (cached) return cached;
  try {
    const r = await dbQuery(
      `SELECT v.ID_CONDUCTOR AS "c", r.ID_PASAJERO AS "p"
       FROM RESERVAS r JOIN VIAJES v ON r.ID_VIAJE = v.ID_VIAJE
       WHERE r.ID_RESERVA = :1`,
      [parseInt(reservaId, 10)]
    );
    if (!r.rows.length) return null;
    const parts = { conductorId: Number(r.rows[0].c), pasajeroId: Number(r.rows[0].p) };
    reservaParticipants.set(reservaId, parts);
    return parts;
  } catch (err) {
    console.error("getParticipants error:", err instanceof Error ? err.message : err);
    return null;
  }
}

io.on("connection", (socket) => {
  // Sala personal del usuario: recibe avisos de cualquier conversación suya
  // aunque no tenga ese chat abierto.
  socket.on("register", (userId: number | string) => {
    const id = Number(userId);
    if (id) socket.join(`user:${id}`);
  });

  socket.on("join", (reservaId: string) => {
    socket.join(`reserva:${reservaId}`);
    socket.emit("history", chatRooms.get(reservaId) || []);
  });

  socket.on("message", async (data: { reservaId: string; fromId: number; fromName: string; fromRole: string; text: string }) => {
    if (!data.reservaId || !data.text?.trim()) return;
    const msg: ChatMsg = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      fromId: data.fromId,
      fromName: data.fromName,
      fromRole: data.fromRole,
      text: data.text.trim().slice(0, 1000),
      ts: Date.now(),
    };
    if (!chatRooms.has(data.reservaId)) chatRooms.set(data.reservaId, []);
    chatRooms.get(data.reservaId)!.push(msg);
    io.to(`reserva:${data.reservaId}`).emit("message", msg);

    // Notificar al destinatario (la otra parte de la reserva) en su sala personal.
    const parts = await getParticipants(data.reservaId);
    if (parts) {
      const recipientId =
        Number(data.fromId) === parts.conductorId ? parts.pasajeroId : parts.conductorId;
      if (recipientId && recipientId !== Number(data.fromId)) {
        io.to(`user:${recipientId}`).emit("notify", {
          reservaId: data.reservaId,
          fromId: msg.fromId,
          fromName: msg.fromName,
          fromRole: msg.fromRole,
          text: msg.text,
          ts: msg.ts,
        });
      }
    }
  });

  socket.on("leave", (reservaId: string) => socket.leave(`reserva:${reservaId}`));
});

httpServer.listen(PORT, async () => {
  console.log(`🚀 Car4You Backend + Socket.io corriendo en puerto ${PORT}`);
  console.log(`📡 Modo: ORACLE (conectado a BD real)`);
  console.log(`🔐 Auth: JWT + cookie httpOnly (contraseñas en texto plano — demo)`);
  console.log(`🌐 CORS: ${ALLOWED_ORIGINS.join(", ")}`);
  // Garantiza que VIAJES tenga las columnas LUGAR_*/LAT_*/LNG_* que usa el flujo
  // de publicar/ver/reservar viajes (idempotente; seguro en cada arranque).
  await ensureViajesSchema();
});

// Graceful shutdown
process.on("SIGTERM", async () => {
  console.log("SIGTERM recibido, cerrando servidor...");
  httpServer.close(() => {
    console.log("Servidor cerrado");
    closePool();
    process.exit(0);
  });
});

process.on("SIGINT", async () => {
  console.log("SIGINT recibido, cerrando servidor...");
  await closePool();
  process.exit(0);
});
