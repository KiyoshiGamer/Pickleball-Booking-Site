import { NextResponse } from "next/server";
import { isValidThemeMode, THEME_COOKIE_NAME, type ThemeMode } from "@/lib/theme";

function parseCookieValue(cookieHeader: string | null, name: string): string | undefined {
  if (!cookieHeader) return undefined;
  for (const part of cookieHeader.split(";")) {
    const [rawKey, ...rest] = part.trim().split("=");
    if (rawKey === name) {
      return decodeURIComponent(rest.join("="));
    }
  }
  return undefined;
}

export async function GET(req: Request) {
  const raw = parseCookieValue(req.headers.get("cookie"), THEME_COOKIE_NAME);
  const theme: ThemeMode = isValidThemeMode(raw) ? raw : "system";
  return NextResponse.json({ success: true, theme });
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const theme = body?.theme;

    if (!isValidThemeMode(theme)) {
      return NextResponse.json(
        { success: false, error: "Theme must be 'light', 'dark', or 'system'." },
        { status: 400 }
      );
    }

    const res = NextResponse.json({ success: true, theme });
    res.cookies.set(THEME_COOKIE_NAME, theme, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
    return res;
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to save theme preference." },
      { status: 500 }
    );
  }
}
