export type CourtSurface = "Outdoor Hard" | "Indoor Cushion" | "Pro Acrylic";
export type CourtStatus = "AVAILABLE" | "OCCUPIED" | "MAINTENANCE";
export type MatchType = "Singles" | "Doubles" | "Open Play" | "Clinic";
export type BookingStatus = "CONFIRMED" | "CHECKED_IN" | "COMPLETED" | "CANCELLED";

export interface Court {
  id: string;
  name: string;
  surface: CourtSurface;
  indoor: boolean;
  hasLights: boolean;
  hourlyRate: number;
  status: CourtStatus;
  nextAvailableSlot: string;
}

export interface Booking {
  id: string;
  courtId: string;
  courtName: string;
  playerName: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g. "09:00 - 10:00"
  matchType: MatchType;
  playersCount: number;
  status: BookingStatus;
  notes?: string;
  createdAt: string;
}

export interface ActivityItem {
  id: string;
  type: "BOOKING_CREATED" | "CHECKED_IN" | "BOOKING_CANCELLED" | "MATCH_COMPLETED";
  message: string;
  timestamp: string;
}

export interface DashboardKPIs {
  upcomingBookings: number;
  availableCourts: number;
  totalCourts: number;
  hoursPlayedThisWeek: number;
  clubRating: number;
  winRatePercent: number;
}

export interface DashboardData {
  kpis: DashboardKPIs;
  courts: Court[];
  bookings: Booking[];
  activity: ActivityItem[];
  availableTimeSlots: string[];
}

export interface CreateBookingInput {
  courtId: string;
  playerName: string;
  date: string;
  timeSlot: string;
  matchType: MatchType;
  playersCount: number;
  notes?: string;
}

export interface CreateCourtInput {
  name: string;
  surface: CourtSurface;
  indoor: boolean;
  hasLights: boolean;
  hourlyRate: number;
  status?: CourtStatus;
  nextAvailableSlot?: string;
}

export interface UpdateCourtInput {
  name?: string;
  surface?: CourtSurface;
  indoor?: boolean;
  hasLights?: boolean;
  hourlyRate?: number;
  status?: CourtStatus;
  nextAvailableSlot?: string;
}
