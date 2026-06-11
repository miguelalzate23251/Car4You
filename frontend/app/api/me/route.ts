import { NextResponse } from "next/server";
import { getSession } from "@/app/actions/auth";

/**
 * GET /api/me
 * Devuelve la sesión actual (leída del JWT en la cookie httpOnly).
 * Útil para componentes cliente que necesitan el userId/nombre/rol.
 */
export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ success: false, data: null }, { status: 401 });
  }
  return NextResponse.json({ success: true, data: session });
}
