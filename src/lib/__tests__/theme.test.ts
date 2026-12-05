import { describe, expect, it } from "vitest";
import { GET as getThemePref, POST as postThemePref } from "@/app/api/preferences/theme/route";
import { getThemeInitScript, isValidThemeMode, resolveTheme } from "@/lib/theme";

describe("Theme utilities and preference API", () => {
  it("validates theme modes and resolves light/dark/system", () => {
    expect(isValidThemeMode("light")).toBe(true);
    expect(isValidThemeMode("dark")).toBe(true);
    expect(isValidThemeMode("system")).toBe(true);
    expect(isValidThemeMode("midnight")).toBe(false);
    expect(isValidThemeMode(null)).toBe(false);

    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
    expect(getThemeInitScript()).toContain("dinkclub.theme");
  });

  it("GET /api/preferences/theme reads cookie or defaults to system", async () => {
    const defaultRes = await getThemePref(
      new Request("http://localhost:3000/api/preferences/theme")
    );
    expect(defaultRes.status).toBe(200);
    expect(await defaultRes.json()).toEqual({ success: true, theme: "system" });

    const cookieRes = await getThemePref(
      new Request("http://localhost:3000/api/preferences/theme", {
        headers: { cookie: "dinkclub_theme=dark; other=1" },
      })
    );
    expect(cookieRes.status).toBe(200);
    expect(await cookieRes.json()).toEqual({ success: true, theme: "dark" });
  });

  it("POST /api/preferences/theme validates input and sets cookie", async () => {
    const badRes = await postThemePref(
      new Request("http://localhost:3000/api/preferences/theme", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: "invalid" }),
      })
    );
    expect(badRes.status).toBe(400);

    const okRes = await postThemePref(
      new Request("http://localhost:3000/api/preferences/theme", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: "dark" }),
      })
    );
    expect(okRes.status).toBe(200);
    expect(await okRes.json()).toEqual({ success: true, theme: "dark" });
    expect(okRes.headers.get("set-cookie")).toContain("dinkclub_theme=dark");
  });
});
