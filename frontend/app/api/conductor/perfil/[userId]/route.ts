"use server";

import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:3001";
const AUTH_SECRET =
  process.env.AUTH_SECRET ||
  "dev_auth_secret_change_in_production_please_32chars_min";
const SECRET_KEY = new TextEncoder().encode(AUTH_SECRET);
const SESSION_COOKIE = "session";

interface SessionPayload {
  userId?: string | number;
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

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const { userId } = await params;

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "User ID required" },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 }
      );
    }

    const session = await readSession(token);
    if (!session?.userId) {
      return NextResponse.json(
        { success: false, message: "Invalid session" },
        { status: 401 }
      );
    }

    // Hacer petición al backend
    const response = await fetch(
      `${BACKEND_URL}/api/conductor/perfil/${userId}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session=${token}`,
        },
      }
    );

    const data = await response.json();

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Proxy error:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const { userId } = await params;

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "User ID required" },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 }
      );
    }

    const session = await readSession(token);
    if (!session?.userId) {
      return NextResponse.json(
        { success: false, message: "Invalid session" },
        { status: 401 }
      );
    }

    const body = await req.json();

    const response = await fetch(
      `${BACKEND_URL}/api/conductor/perfil/${userId}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session=${token}`,
        },
        body: JSON.stringify(body),
      }
    );

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Proxy error:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}
