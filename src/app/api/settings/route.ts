import { NextResponse } from "next/server";
import {
  getSettings,
  SettingsDomainError,
  updateSettings,
} from "@/lib/settings/store";
import { THEME_COOKIE_NAME } from "@/lib/theme";

export async function GET() {
  try {
    const settings = getSettings();
    return NextResponse.json({ success: true, settings });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to load settings." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const settings = updateSettings({
      displayName: body.displayName,
      email: body.email,
      duprRating: body.duprRating,
      theme: body.theme,
      notifications: body.notifications,
      bookingDefaults: body.bookingDefaults,
    });

    const res = NextResponse.json({ success: true, settings });
    if (body.theme !== undefined) {
      res.cookies.set(THEME_COOKIE_NAME, settings.theme, {
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
        sameSite: "lax",
      });
    }
    return res;
  } catch (err: any) {
    if (err instanceof SettingsDomainError) {
      return NextResponse.json(
        { success: false, error: err.message },
        { status: err.statusCode }
      );
    }
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to update settings." },
      { status: 500 }
    );
  }
}
