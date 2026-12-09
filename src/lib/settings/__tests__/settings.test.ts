import { beforeEach, describe, expect, it } from "vitest";
import { GET as getSettingsRoute, PATCH as patchSettingsRoute } from "@/app/api/settings/route";
import {
  getSettings,
  resetSettingsStore,
  SettingsDomainError,
  updateSettings,
} from "../store";

describe("Settings store & /api/settings", () => {
  beforeEach(() => {
    resetSettingsStore();
  });

  it("returns default settings and applies valid partial updates", () => {
    const initial = getSettings();
    expect(initial.theme).toBe("system");
    expect(initial.bookingDefaults.defaultMatchType).toBe("Doubles");

    const updated = updateSettings({
      displayName: "Maya Chen",
      duprRating: 4.35,
      theme: "dark",
      notifications: { marketingEmails: true },
      bookingDefaults: { defaultMatchType: "Singles", defaultPlayersCount: 2 },
    });

    expect(updated.displayName).toBe("Maya Chen");
    expect(updated.duprRating).toBe(4.35);
    expect(updated.theme).toBe("dark");
    expect(updated.notifications.marketingEmails).toBe(true);
    expect(updated.notifications.bookingReminders).toBe(true);
    expect(updated.bookingDefaults.defaultMatchType).toBe("Singles");
    expect(updated.bookingDefaults.defaultPlayersCount).toBe(2);
  });

  it("rejects invalid settings inputs with SettingsDomainError", () => {
    expect(() => updateSettings({ displayName: "A" })).toThrowError(SettingsDomainError);
    expect(() => updateSettings({ email: "not-an-email" })).toThrowError(SettingsDomainError);
    expect(() => updateSettings({ duprRating: 9.5 })).toThrowError(SettingsDomainError);
    expect(() => updateSettings({ theme: "neon" as any })).toThrowError(SettingsDomainError);
    expect(() =>
      updateSettings({ bookingDefaults: { defaultPlayersCount: 6 } })
    ).toThrowError(SettingsDomainError);
  });

  it("GET and PATCH /api/settings handle valid updates, theme cookie, and 400 errors", async () => {
    const getRes = await getSettingsRoute();
    expect(getRes.status).toBe(200);
    const getJson = await getRes.json();
    expect(getJson.success).toBe(true);
    expect(getJson.settings.displayName).toBe("Alex Rivera");

    const badJsonRes = await patchSettingsRoute(
      new Request("http://localhost:3000/api/settings", {
        method: "PATCH",
        body: "{invalid",
      })
    );
    expect(badJsonRes.status).toBe(400);

    const invalidFieldRes = await patchSettingsRoute(
      new Request("http://localhost:3000/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ duprRating: 1.0 }),
      })
    );
    expect(invalidFieldRes.status).toBe(400);

    const okRes = await patchSettingsRoute(
      new Request("http://localhost:3000/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          theme: "dark",
          notifications: { lowStockAlerts: false },
        }),
      })
    );
    expect(okRes.status).toBe(200);
    const okJson = await okRes.json();
    expect(okJson.settings.theme).toBe("dark");
    expect(okJson.settings.notifications.lowStockAlerts).toBe(false);
    expect(okRes.headers.get("set-cookie")).toContain("dinkclub_theme=dark");
  });
});
