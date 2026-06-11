import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const AUTH_SECRET =
  process.env.AUTH_SECRET ||
  "dev_auth_secret_change_in_production_please_32chars_min";
const SECRET_KEY = new TextEncoder().encode(AUTH_SECRET);
const SESSION_COOKIE = "session";

type Role = "admin" | "conductor" | "pasajero";

interface SessionPayload {
  userId?: string | number;
  rol?: Role | string;
  [k: string]: unknown;
}

async function readSession(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET_KEY);
    return payload as SessionPayload;
  } catch {
    return null;
  }
}

function normalizeRole(raw: unknown): Role {
  const s = String(raw || "").toLowerCase();
  if (s.includes("admin")) return "admin";
  if (s.includes("conductor") || s.includes("driver")) return "conductor";
  return "pasajero";
}

/**
 * Next.js 16 proxy (antes "middleware"): se ejecuta en Edge runtime
 * para todas las rutas que matcheen `config.matcher`.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await readSession(token) : null;

  // Sin sesión válida → /login con redirect
  if (!session || !session.userId) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const rol = normalizeRole(session.rol);

  // Admin tiene acceso a todo
  if (rol === "admin") return NextResponse.next();

  // Pasajero solo puede entrar a /dashboard/pasajero y /dashboard/seleccionar-rol
  if (rol === "pasajero") {
    if (
      pathname.startsWith("/dashboard/pasajero") ||
      pathname.startsWith("/dashboard/seleccionar-rol")
    ) {
      return NextResponse.next();
    }
    return NextResponse.redirect(new URL("/dashboard/pasajero", request.url));
  }

  // Conductor solo puede entrar a /dashboard/conductor y /dashboard/seleccionar-rol
  if (rol === "conductor") {
    if (
      pathname.startsWith("/dashboard/conductor") ||
      pathname.startsWith("/dashboard/seleccionar-rol")
    ) {
      return NextResponse.next();
    }
    return NextResponse.redirect(new URL("/dashboard/conductor", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
