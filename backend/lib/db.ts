import oracledb, { Pool, Connection } from "oracledb";
import dotenv from "dotenv";
import path from "path";

// Cargar .env explícitamente
const envPath = path.resolve(process.cwd(), ".env");
dotenv.config({ path: envPath });

/**
 * Capa de abstracción para Oracle Database (Backend)
 * Devuelve resultados con forma { rows, rowCount }
 * Usa THIN MODE: puro Node.js, sin Oracle Client.
 */

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;

/**
 * Configuración de Oracle (lee env vars; fallback solo en desarrollo).
 */
function getDatabaseConfig() {
  const isDev = process.env.NODE_ENV !== "production";

  const user = process.env.DB_USER;
  const password = process.env.DB_PASSWORD;
  const connectString = process.env.DB_CONNECTION_STRING;

  if (!isDev) {
    if (!user || !password || !connectString) {
      throw new Error(
        "CRITICAL: Missing Oracle database configuration. Set DB_USER, DB_PASSWORD, and DB_CONNECTION_STRING"
      );
    }
  } else {
    if (!user) console.warn("DB_USER not set, using development default: C##PPI");
    if (!password) console.warn("DB_PASSWORD not set, using development default");
    if (!connectString) console.warn("DB_CONNECTION_STRING not set, using development default");
  }

  return {
    user: user || "C##PPI",
    password: password || "1023",
    connectString: connectString || "localhost:1521/xe",
  };
}

const dbConfig = getDatabaseConfig();

/**
 * Pool de conexiones (lazy).
 */
let pool: Pool | null = null;

export async function getPool(): Promise<Pool> {
  if (pool) return pool;

  try {
    pool = await oracledb.getPool("car4you_backend_pool");
    console.log("Connected to existing Oracle pool");
    return pool;
  } catch {
    try {
      pool = await oracledb.createPool({
        ...dbConfig,
        poolAlias: "car4you_backend_pool",
        poolMin: 2,
        poolMax: 10,
        poolIncrement: 2,
        poolTimeout: 60,
      });
      console.log("Oracle pool created (Thin mode)");
      return pool;
    } catch (createErr) {
      console.error("Failed to create Oracle pool:", createErr);
      throw createErr;
    }
  }
}

export interface QueryResult {
  rows: Record<string, any>[];
  rowCount: number;
  outBinds?: any;
}

/**
 * Ejecuta una consulta SQL. Placeholders Oracle: :1, :2, :3...
 */
export async function query(
  sql: string,
  params: any[] = [],
  options: { autoCommit?: boolean } = {}
): Promise<QueryResult> {
  const startTime = Date.now();
  let connection: Connection | null = null;

  try {
    const oraclePool = await getPool();
    connection = await oraclePool.getConnection();

    if (process.env.NODE_ENV === "development") {
      console.log("SQL:", sql.replace(/\s+/g, " ").slice(0, 200));
    }

    const result = await connection.execute(sql, params, {
      autoCommit: options.autoCommit ?? true,
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    const duration = Date.now() - startTime;
    const rowCount = result.rowsAffected ?? (result.rows ? result.rows.length : 0);

    if (process.env.NODE_ENV === "development") {
      console.log(`Query OK in ${duration}ms`, { rows: rowCount });
    }

    return {
      rows: (result.rows as Record<string, any>[]) || [],
      rowCount,
      outBinds: result.outBinds,
    };
  } catch (error) {
    const duration = Date.now() - startTime;
    console.error(`DB error after ${duration}ms:`, {
      sql: sql.replace(/\s+/g, " ").slice(0, 200),
      error: error instanceof Error ? error.message : error,
    });
    throw error;
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error("Error closing Oracle connection:", closeErr);
      }
    }
  }
}

/**
 * Conexión directa (para transacciones manuales).
 */
export async function getClient(): Promise<Connection> {
  const oraclePool = await getPool();
  return oraclePool.getConnection();
}

/**
 * Auto-migración idempotente del esquema de VIAJES.
 *
 * El INSERT de publicar y TODOS los SELECT de viajes/reservas usan columnas que
 * solo agregan las migraciones 07_ALTER_VIAJES_LUGAR.sql y 08_ALTER_VIAJES_COORDS.sql.
 * Si esas migraciones no se corrieron (o se corrieron a medias), las consultas
 * lanzan ORA-00904 y se rompe publicar → ver → chatear. Esta función garantiza
 * que las columnas existan en cada arranque del backend, sin depender de correr
 * SQL a mano. Es segura de ejecutar siempre: solo agrega lo que falta.
 */
export async function ensureViajesSchema(): Promise<void> {
  // Columnas requeridas por el código (nombre → definición de tipo Oracle)
  const required: { name: string; ddl: string }[] = [
    { name: "LUGAR_ORIGEN", ddl: "LUGAR_ORIGEN VARCHAR2(255)" },
    { name: "LUGAR_DESTINO", ddl: "LUGAR_DESTINO VARCHAR2(255)" },
    { name: "LAT_ORIGEN", ddl: "LAT_ORIGEN NUMBER(10,7)" },
    { name: "LNG_ORIGEN", ddl: "LNG_ORIGEN NUMBER(10,7)" },
    { name: "LAT_DESTINO", ddl: "LAT_DESTINO NUMBER(10,7)" },
    { name: "LNG_DESTINO", ddl: "LNG_DESTINO NUMBER(10,7)" },
    { name: "CUPOS", ddl: "CUPOS NUMBER(3)" },
  ];

  try {
    const existing = await query(
      `SELECT COLUMN_NAME FROM USER_TAB_COLUMNS WHERE TABLE_NAME = 'VIAJES'`
    );
    const present = new Set(
      existing.rows.map((r) => String(r.COLUMN_NAME).toUpperCase())
    );

    const missing = required.filter((c) => !present.has(c.name));
    if (missing.length === 0) {
      console.log("✅ Esquema VIAJES verificado (todas las columnas presentes)");
      return;
    }

    // Agrega todas las faltantes en un solo ALTER (más rápido y atómico).
    const ddl = `ALTER TABLE VIAJES ADD (${missing.map((c) => c.ddl).join(", ")})`;
    try {
      await query(ddl, [], { autoCommit: true });
      console.log(
        `✅ Esquema VIAJES: columnas añadidas → ${missing.map((c) => c.name).join(", ")}`
      );
    } catch (alterErr) {
      // ORA-01430: la columna ya existe (carrera entre instancias). No es fatal.
      const msg = alterErr instanceof Error ? alterErr.message : String(alterErr);
      if (msg.includes("ORA-01430")) {
        console.log("ℹ️  Esquema VIAJES: columnas ya existían (ORA-01430 ignorado)");
      } else {
        throw alterErr;
      }
    }

    // Backfill de LUGAR_* desde CIUDADES si se acaban de crear (fallback legible).
    const lugarAgregado = missing.some(
      (c) => c.name === "LUGAR_ORIGEN" || c.name === "LUGAR_DESTINO"
    );
    if (lugarAgregado) {
      try {
        await query(
          `UPDATE VIAJES v
             SET LUGAR_ORIGEN  = (SELECT c.NOMBRE FROM CIUDADES c WHERE c.ID_CIUDAD = v.ID_CIUDAD_ORIGEN),
                 LUGAR_DESTINO = (SELECT c.NOMBRE FROM CIUDADES c WHERE c.ID_CIUDAD = v.ID_CIUDAD_DESTINO)
           WHERE LUGAR_ORIGEN IS NULL`,
          [],
          { autoCommit: true }
        );
      } catch (backfillErr) {
        console.warn(
          "Backfill de LUGAR_* falló (no crítico):",
          backfillErr instanceof Error ? backfillErr.message : backfillErr
        );
      }
    }
  } catch (error) {
    // No tumbar el server: solo avisar. Si la BD está caída, ya fallará en otros sitios.
    console.error(
      "⚠️  ensureViajesSchema falló (revisa la conexión a Oracle):",
      error instanceof Error ? error.message : error
    );
  }
}

/**
 * Cierra el pool (útil para shutdown).
 */
export async function closePool(): Promise<void> {
  if (pool) {
    try {
      await pool.close();
      pool = null;
      console.log("Oracle pool closed");
    } catch (err) {
      console.error("Error closing Oracle pool:", err);
    }
  }
}

export default getPool;
