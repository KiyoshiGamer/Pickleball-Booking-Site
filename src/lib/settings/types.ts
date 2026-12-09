import type { MatchType } from "@/lib/pickleball/types";
import type { ThemeMode } from "@/lib/theme";

export interface NotificationSettings {
  bookingReminders: boolean;
  tournamentUpdates: boolean;
  lowStockAlerts: boolean;
  marketingEmails: boolean;
}

export interface BookingDefaultSettings {
  preferredCourtId: string;
  defaultMatchType: MatchType;
  defaultPlayersCount: number;
  autoCheckInReminderMinutes: number;
}

export interface SiteSettings {
  displayName: string;
  email: string;
  duprRating: number;
  theme: ThemeMode;
  notifications: NotificationSettings;
  bookingDefaults: BookingDefaultSettings;
  updatedAt: string;
}

export interface UpdateSettingsInput {
  displayName?: string;
  email?: string;
  duprRating?: number;
  theme?: ThemeMode;
  notifications?: Partial<NotificationSettings>;
  bookingDefaults?: Partial<BookingDefaultSettings>;
}
