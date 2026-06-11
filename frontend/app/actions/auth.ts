"use server";

import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import type { SessionData, UserRole } from "@/lib/types";

// ============================================================================
// Configuración compartida
// ============================================================================

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:3001";

const AUTH_SECRET =
  process.env.AUTH_SECRET ||
  "dev_auth_secret_change_in_production_please_32chars_min";
const SECRET_KEY = new TextEncoder().encode(AUTH_SECRET);

const SESSION_COOKIE = "session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 días

// ============================================================================
// Helpers JWT
// ============================================================================

function normalizeRole(raw: unknown): UserRole {
  const s = String(raw || "").toLowerCase();
  if (s.includes("admin")) return "admin";
  if (s.includes("conductor") || s.includes("driver")) return "conductor";
  return "pasajero";
}

async function signSession(payload: SessionData): Promise<string> {
  // El JWT siempre lleva userId como NUMBER para ser consistente con el backend
  // (evita 403 cuando el backend compara con `===`).
  const jwtPayload = {
    ...payload,
    userId: Number(payload.userId),
  };
  return await new SignJWT(jwtPayload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(SECRET_KEY);
}

async function verifySession(token: string): Promise<SessionData | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET_KEY);
    const userId = String(payload.userId ?? "");
    const nombre = String(payload.nombre ?? "");
    const correo = String(payload.correo ?? "");
    const rol = normalizeRole(payload.rol);
    if (!userId || !correo) return null;
    return { userId, nombre, correo, rol };
  } catch {
    return null;
  }
}

async function writeSessionCookie(payload: SessionData): Promise<void> {
  const jwt = await signSession(payload);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, jwt, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

// ============================================================================
// API pública (server actions)
// ============================================================================

export interface AuthResult {
  success: boolean;
  message: string;
  user?: {
    id: string;
    nombre: string;
    correo: string;
    rol: UserRole;
  };
}

/**
 * Devuelve la sesión actual o null si no hay JWT válido en la cookie.
 * Pensado para Server Components y Server Actions.
 */
export async function getSession(): Promise<SessionData | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return await verifySession(token);
}

/**
 * Inicia sesión contra el backend y guarda la cookie JWT del frontend.
 */
export async function loginUser(formData: FormData): Promise<AuthResult> {
  try {
    const correo = String(formData.get("correo") || "").trim();
    const password = String(formData.get("password") || "");

    if (!correo || !password) {
      return { success: false, message: "Correo y contraseña son requeridos" };
    }

    const response = await fetch(`${BACKEND_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ correo, password }),
      // server-to-server: no necesitamos credentials del navegador
      cache: "no-store",
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data?.success) {
      return {
        success: false,
        message:
          data?.message ||
          data?.error?.details?.[0]?.message ||
          "Credenciales inválidas",
      };
    }

    const u = data.data || {};
    const session: SessionData = {
      userId: String(u.userId ?? u.id_usuario ?? u.id ?? ""),
      nombre: String(u.nombre ?? ""),
      correo: String(u.correo ?? correo),
      rol: normalizeRole(u.rol),
    };

    if (!session.userId) {
      return { success: false, message: "Respuesta inválida del servidor" };
    }

    await writeSessionCookie(session);

    return {
      success: true,
      message: "Inicio de sesión exitoso",
      user: {
        id: session.userId,
        nombre: session.nombre,
        correo: session.correo,
        rol: session.rol,
      },
    };
  } catch (error) {
    console.error("Login error:", error);
    return { success: false, message: "Error en la conexión con el servidor" };
  }
}

/**
 * Registra un usuario nuevo (rol pasajero por defecto) y deja sesión iniciada.
 */
export async function registerUser(formData: FormData): Promise<AuthResult> {
  try {
    const nombre = String(formData.get("nombre") || "").trim();
    const telefono = String(formData.get("telefono") || "").trim();
    const tipoCuenta = String(formData.get("tipo_cuenta") || "pasajero").trim();
    const correo = String(formData.get("correo") || "").trim();
    const password = String(formData.get("password") || "");
    const confirmPasswordRaw = formData.get("confirmPassword");
    const confirmPassword =
      confirmPasswordRaw == null ? undefined : String(confirmPasswordRaw);
    const codigoEmpresa = String(formData.get("codigo_empresa") || "").trim();

    if (!nombre || !correo || !password) {
      return { success: false, message: "Nombre, correo y contraseña son requeridos" };
    }
    if (confirmPassword !== undefined && password !== confirmPassword) {
      return { success: false, message: "Las contraseñas no coinciden" };
    }

    const response = await fetch(`${BACKEND_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nombre,
        telefono: telefono || undefined,
        tipo_cuenta: tipoCuenta,
        correo,
        password,
        confirmPassword,
        codigo_empresa: codigoEmpresa || undefined,
      }),
      cache: "no-store",
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data?.success) {
      const firstDetail = data?.error?.details?.[0]?.message;
      return {
        success: false,
        message: data?.message || firstDetail || "Error al registrarse",
      };
    }

    const u = data.data || {};
    const session: SessionData = {
      userId: String(u.userId ?? u.id_usuario ?? u.id ?? ""),
      nombre: String(u.nombre ?? nombre),
      correo: String(u.correo ?? correo),
      rol: normalizeRole(u.rol),
    };

    if (!session.userId) {
      return { success: false, message: "Respuesta inválida del servidor" };
    }

    await writeSessionCookie(session);

    return {
      success: true,
      message: "Registro exitoso",
      user: {
        id: session.userId,
        nombre: session.nombre,
        correo: session.correo,
        rol: session.rol,
      },
    };
  } catch (error) {
    console.error("Register error:", error);
    return { success: false, message: "Error en la conexión con el servidor" };
  }
}

/**
 * Cierra la sesión: borra la cookie JWT local y avisa al backend (best-effort).
 */
export async function logoutUser(): Promise<{ success: boolean }> {
  try {
    await clearSessionCookie();
  } catch (err) {
    console.error("Error clearing session cookie:", err);
  }

  try {
    await fetch(`${BACKEND_URL}/api/auth/logout`, {
      method: "POST",
      cache: "no-store",
    });
  } catch {
    // best-effort
  }

  return { success: true };
}
