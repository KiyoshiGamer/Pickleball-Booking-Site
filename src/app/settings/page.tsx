"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { useTheme } from "@/components/theme/ThemeProvider";
import type { MatchType } from "@/lib/pickleball/types";
import type { SiteSettings } from "@/lib/settings/types";
import type { ThemeMode } from "@/lib/theme";

const COURTS = [
  { id: "court-1", name: "Championship Court 1" },
  { id: "court-2", name: "Sunset Court 2" },
  { id: "court-3", name: "Indoor Arena A" },
  { id: "court-4", name: "Indoor Arena B" },
];

const MATCH_TYPES: MatchType[] = ["Singles", "Doubles", "Open Play", "Clinic"];
const THEME_OPTIONS: { value: ThemeMode; label: string; desc: string }[] = [
  { value: "light", label: "Light", desc: "Bright court-side palette" },
  { value: "dark", label: "Dark", desc: "Low-glare evening mode" },
  { value: "system", label: "System", desc: "Match OS appearance" },
];

export default function SettingsPage() {
  const { setTheme } = useTheme();

  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const loadSettings = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch("/api/settings", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to load settings.");
      }
      setSettings(json.settings);
    } catch (err: any) {
      setError(err?.message || "Unable to fetch settings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;

    setSaving(true);
    setError(null);
    setSavedMessage(null);

    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: settings.displayName,
          email: settings.email,
          duprRating: settings.duprRating,
          theme: settings.theme,
          notifications: settings.notifications,
          bookingDefaults: settings.bookingDefaults,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to save settings.");
      }
      setSettings(json.settings);
      setTheme(json.settings.theme);
      setSavedMessage("Settings saved successfully.");
    } catch (err: any) {
      setError(err?.message || "Could not save settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-sm font-bold text-white shadow-sm">
              PB
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                DinkClub Settings
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Profile, appearance, notifications & booking defaults
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ThemeToggle />
            <Link
              href="/dashboard"
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Dashboard
            </Link>
            <Link
              href="/inventory"
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Inventory
            </Link>
            <Link
              href="/tournaments"
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Tournaments
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {error && (
          <div
            role="alert"
            className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-300"
          >
            <span>{error}</span>
            <button type="button" onClick={loadSettings} className="font-semibold underline">
              Retry
            </button>
          </div>
        )}

        {savedMessage && (
          <div
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/50 dark:text-emerald-300"
          >
            {savedMessage}
          </div>
        )}

        {loading || !settings ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              />
            ))}
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-6">
            {/* Profile */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Player Profile
              </h2>
              <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
                Used across court reservations and tournament entries
              </p>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="displayName"
                    className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Display Name
                  </label>
                  <input
                    id="displayName"
                    type="text"
                    value={settings.displayName}
                    onChange={(e) =>
                      setSettings({ ...settings, displayName: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Email Address
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={settings.email}
                    onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>

                <div>
                  <label
                    htmlFor="duprRating"
                    className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    DUPR Rating
                  </label>
                  <input
                    id="duprRating"
                    type="number"
                    step="0.05"
                    min="2.0"
                    max="8.0"
                    value={settings.duprRating}
                    onChange={(e) =>
                      setSettings({ ...settings, duprRating: Number(e.target.value) })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
              </div>
            </section>

            {/* Appearance */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Appearance
              </h2>
              <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
                Choose your preferred color theme across all pages
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {THEME_OPTIONS.map((opt) => {
                  const selected = settings.theme === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        setSettings({ ...settings, theme: opt.value });
                        setTheme(opt.value);
                      }}
                      className={`rounded-xl border p-3.5 text-left transition ${
                        selected
                          ? "border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40"
                          : "border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-950/60"
                      }`}
                    >
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">
                        {opt.label}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {opt.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Notifications */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Notifications
              </h2>
              <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
                Control court reminders, bracket updates, and pro shop alerts
              </p>

              <div className="space-y-3">
                {[
                  {
                    key: "bookingReminders" as const,
                    label: "Court Booking Reminders",
                    desc: "Notify before scheduled court check-in",
                  },
                  {
                    key: "tournamentUpdates" as const,
                    label: "Tournament Bracket Updates",
                    desc: "Receive match callouts and bracket schedule changes",
                  },
                  {
                    key: "lowStockAlerts" as const,
                    label: "Inventory Low-Stock Alerts",
                    desc: "Alert staff when pro shop SKUs drop below minimum stock",
                  },
                  {
                    key: "marketingEmails" as const,
                    label: "Club Clinics & Promotions",
                    desc: "Occasional news about clinics and pro-am events",
                  },
                ].map((item) => (
                  <label
                    key={item.key}
                    className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-100 bg-slate-50/60 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/40"
                  >
                    <div>
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {item.label}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {item.desc}
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.notifications[item.key]}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          notifications: {
                            ...settings.notifications,
                            [item.key]: e.target.checked,
                          },
                        })
                      }
                      className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                    />
                  </label>
                ))}
              </div>
            </section>

            {/* Booking Defaults */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Booking Defaults
              </h2>
              <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
                Pre-fill new court reservations with your usual preferences
              </p>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Preferred Court
                  </label>
                  <select
                    value={settings.bookingDefaults.preferredCourtId}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        bookingDefaults: {
                          ...settings.bookingDefaults,
                          preferredCourtId: e.target.value,
                        },
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                  >
                    {COURTS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Default Match Type
                  </label>
                  <select
                    value={settings.bookingDefaults.defaultMatchType}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        bookingDefaults: {
                          ...settings.bookingDefaults,
                          defaultMatchType: e.target.value as MatchType,
                        },
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                  >
                    {MATCH_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Default Players
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={4}
                    value={settings.bookingDefaults.defaultPlayersCount}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        bookingDefaults: {
                          ...settings.bookingDefaults,
                          defaultPlayersCount: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Reminder Lead (mins)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={180}
                    value={settings.bookingDefaults.autoCheckInReminderMinutes}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        bookingDefaults: {
                          ...settings.bookingDefaults,
                          autoCheckInReminderMinutes: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
              </div>
            </section>

            <div className="flex items-center justify-end gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Settings"}
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
