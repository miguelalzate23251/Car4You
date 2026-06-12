import { NextResponse } from "next/server";

export async function POST() {
  try {
    const secure = process.env.NODE_ENV === "production";
    const cookie = `session=; Max-Age=0; Path=/; HttpOnly; SameSite=Lax${secure ? "; Secure" : ""}`;
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Set-Cookie": cookie,
      },
    });
  } catch (error) {
    console.error("Logout API error:", error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
