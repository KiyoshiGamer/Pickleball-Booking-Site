import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!email || !password || password.length < 6) {
      return NextResponse.json(
        { success: false, error: "Valid email and password (6+ chars) are required." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      token: `pb_${Buffer.from(email).toString("base64url")}`,
      user: { email, name: email.split("@")[0] },
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Authentication failed." },
      { status: 500 }
    );
  }
}
