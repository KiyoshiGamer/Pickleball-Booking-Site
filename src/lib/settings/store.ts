import type { MatchType } from "@/lib/pickleball/types";
import { isValidThemeMode } from "@/lib/theme";
import type { SiteSettings, UpdateSettingsInput } from "./types";

const VALID_MATCH_TYPES: MatchType[] = ["Singles", "Doubles", "Open Play", "Clinic"];

function createDefaultSettings(): SiteSettings {
  return {
    displayName: "Alex Rivera",
    email: "alex@dinkclub.io",
    duprRating: 4.15,
    theme: "system",
    notifications: {
      bookingReminders: true,
      tournamentUpdates: true,
      lowStockAlerts: true,
      marketingEmails: false,
    },
    bookingDefaults: {
      preferredCourtId: "court-1",
      defaultMatchType: "Doubles",
      defaultPlayersCount: 4,
      autoCheckInReminderMinutes: 30,
    },
    updatedAt: new Date().toISOString(),
  };
}

const globalForSettings = globalThis as unknown as {
  __pickleballSettingsStore?: SiteSettings;
};

function getStore(): SiteSettings {
  if (!globalForSettings.__pickleballSettingsStore) {
    globalForSettings.__pickleballSettingsStore = createDefaultSettings();
  }
  return globalForSettings.__pickleballSettingsStore;
}

export function resetSettingsStore(): void {
  globalForSettings.__pickleballSettingsStore = createDefaultSettings();
}

export class SettingsDomainError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function getSettings(): SiteSettings {
  const s = getStore();
  return {
    ...s,
    notifications: { ...s.notifications },
    bookingDefaults: { ...s.bookingDefaults },
  };
}

export function updateSettings(input: UpdateSettingsInput): SiteSettings {
  const current = getStore();

  const nextDisplayName =
    input.displayName !== undefined
      ? String(input.displayName).trim()
      : current.displayName;
  if (nextDisplayName.length < 2) {
    throw new SettingsDomainError("Display name must be at least 2 characters.", 400);
  }

  const nextEmail =
    input.email !== undefined ? String(input.email).trim() : current.email;
  if (!/^[\w.-]+@[\w.-]+\.[a-zA-Z]{2,}$/.test(nextEmail)) {
    throw new SettingsDomainError("Please enter a valid email address.", 400);
  }

  let nextDupr = current.duprRating;
  if (input.duprRating !== undefined) {
    const parsed = Number(input.duprRating);
    if (!Number.isFinite(parsed) || parsed < 2.0 || parsed > 8.0) {
      throw new SettingsDomainError("DUPR rating must be between 2.0 and 8.0.", 400);
    }
    nextDupr = Math.round(parsed * 100) / 100;
  }

  let nextTheme = current.theme;
  if (input.theme !== undefined) {
    if (!isValidThemeMode(input.theme)) {
      throw new SettingsDomainError("Theme must be 'light', 'dark', or 'system'.", 400);
    }
    nextTheme = input.theme;
  }

  const nextNotifications = { ...current.notifications };
  if (input.notifications) {
    const keys = [
      "bookingReminders",
      "tournamentUpdates",
      "lowStockAlerts",
      "marketingEmails",
    ] as const;
    for (const key of keys) {
      if (input.notifications[key] !== undefined) {
        if (typeof input.notifications[key] !== "boolean") {
          throw new SettingsDomainError(`Notification setting "${key}" must be a boolean.`, 400);
        }
        nextNotifications[key] = input.notifications[key] as boolean;
      }
    }
  }

  const nextBookingDefaults = { ...current.bookingDefaults };
  if (input.bookingDefaults) {
    if (input.bookingDefaults.preferredCourtId !== undefined) {
      const courtId = String(input.bookingDefaults.preferredCourtId).trim();
      if (!courtId) {
        throw new SettingsDomainError("Preferred court ID cannot be empty.", 400);
      }
      nextBookingDefaults.preferredCourtId = courtId;
    }
    if (input.bookingDefaults.defaultMatchType !== undefined) {
      if (!VALID_MATCH_TYPES.includes(input.bookingDefaults.defaultMatchType)) {
        throw new SettingsDomainError("Invalid default match type.", 400);
      }
      nextBookingDefaults.defaultMatchType = input.bookingDefaults.defaultMatchType;
    }
    if (input.bookingDefaults.defaultPlayersCount !== undefined) {
      const count = Number(input.bookingDefaults.defaultPlayersCount);
      if (!Number.isInteger(count) || count < 1 || count > 4) {
        throw new SettingsDomainError("Default players count must be between 1 and 4.", 400);
      }
      nextBookingDefaults.defaultPlayersCount = count;
    }
    if (input.bookingDefaults.autoCheckInReminderMinutes !== undefined) {
      const mins = Number(input.bookingDefaults.autoCheckInReminderMinutes);
      if (!Number.isInteger(mins) || mins < 0 || mins > 180) {
        throw new SettingsDomainError(
          "Check-in reminder lead time must be between 0 and 180 minutes.",
          400
        );
      }
      nextBookingDefaults.autoCheckInReminderMinutes = mins;
    }
  }

  const updated: SiteSettings = {
    displayName: nextDisplayName,
    email: nextEmail,
    duprRating: nextDupr,
    theme: nextTheme,
    notifications: nextNotifications,
    bookingDefaults: nextBookingDefaults,
    updatedAt: new Date().toISOString(),
  };

  globalForSettings.__pickleballSettingsStore = updated;
  return getSettings();
}
