import type {
  ActivityItem,
  Booking,
  BookingStatus,
  Court,
  CourtStatus,
  CourtSurface,
  CreateBookingInput,
  CreateCourtInput,
  DashboardData,
  MatchType,
  UpdateCourtInput,
} from "./types";

const TIME_SLOTS = [
  "07:00 - 08:00",
  "08:00 - 09:00",
  "09:00 - 10:00",
  "10:00 - 11:00",
  "11:00 - 12:00",
  "14:00 - 15:00",
  "15:00 - 16:00",
  "16:00 - 17:00",
  "17:00 - 18:00",
  "18:00 - 19:00",
  "19:00 - 20:00",
];

const VALID_MATCH_TYPES: MatchType[] = ["Singles", "Doubles", "Open Play", "Clinic"];
const VALID_COURT_SURFACES: CourtSurface[] = [
  "Outdoor Hard",
  "Indoor Cushion",
  "Pro Acrylic",
];
const VALID_COURT_STATUSES: CourtStatus[] = ["AVAILABLE", "OCCUPIED", "MAINTENANCE"];

interface PickleballStoreState {
  courts: Court[];
  bookings: Booking[];
  activity: ActivityItem[];
}

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function getTomorrowIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

function createInitialState(): PickleballStoreState {
  const today = getTodayIso();
  const tomorrow = getTomorrowIso();

  const courts: Court[] = [
    {
      id: "court-1",
      name: "Championship Court 1",
      surface: "Pro Acrylic",
      indoor: false,
      hasLights: true,
      hourlyRate: 36,
      status: "AVAILABLE",
      nextAvailableSlot: "16:00 - 17:00",
    },
    {
      id: "court-2",
      name: "Sunset Court 2",
      surface: "Outdoor Hard",
      indoor: false,
      hasLights: true,
      hourlyRate: 28,
      status: "OCCUPIED",
      nextAvailableSlot: "17:00 - 18:00",
    },
    {
      id: "court-3",
      name: "Indoor Arena A",
      surface: "Indoor Cushion",
      indoor: true,
      hasLights: true,
      hourlyRate: 42,
      status: "AVAILABLE",
      nextAvailableSlot: "15:00 - 16:00",
    },
    {
      id: "court-4",
      name: "Indoor Arena B",
      surface: "Indoor Cushion",
      indoor: true,
      hasLights: true,
      hourlyRate: 42,
      status: "AVAILABLE",
      nextAvailableSlot: "18:00 - 19:00",
    },
    {
      id: "court-5",
      name: "Garden Practice Court",
      surface: "Outdoor Hard",
      indoor: false,
      hasLights: false,
      hourlyRate: 22,
      status: "MAINTENANCE",
      nextAvailableSlot: "Tomorrow 08:00",
    },
  ];

  const bookings: Booking[] = [
    {
      id: "bk-101",
      courtId: "court-2",
      courtName: "Sunset Court 2",
      playerName: "Alex Rivera",
      date: today,
      timeSlot: "15:00 - 16:00",
      matchType: "Doubles",
      playersCount: 4,
      status: "CHECKED_IN",
      notes: "DUPR 4.0 ladder match",
      createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    },
    {
      id: "bk-102",
      courtId: "court-1",
      courtName: "Championship Court 1",
      playerName: "Maya Chen",
      date: today,
      timeSlot: "17:00 - 18:00",
      matchType: "Singles",
      playersCount: 2,
      status: "CONFIRMED",
      notes: "Serve & return drill session",
      createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    },
    {
      id: "bk-103",
      courtId: "court-3",
      courtName: "Indoor Arena A",
      playerName: "Jordan Patel",
      date: tomorrow,
      timeSlot: "09:00 - 10:00",
      matchType: "Open Play",
      playersCount: 4,
      status: "CONFIRMED",
      createdAt: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
    },
    {
      id: "bk-104",
      courtId: "court-4",
      courtName: "Indoor Arena B",
      playerName: "Elena Brooks",
      date: today,
      timeSlot: "08:00 - 09:00",
      matchType: "Clinic",
      playersCount: 4,
      status: "COMPLETED",
      notes: "Third-shot drop clinic",
      createdAt: new Date(Date.now() - 1000 * 60 * 360).toISOString(),
    },
  ];

  const activity: ActivityItem[] = [
    {
      id: "act-1",
      type: "CHECKED_IN",
      message: "Alex Rivera checked in on Sunset Court 2 (Doubles)",
      timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    },
    {
      id: "act-2",
      type: "BOOKING_CREATED",
      message: "Jordan Patel booked Indoor Arena A for tomorrow 09:00 - 10:00",
      timestamp: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
    },
    {
      id: "act-3",
      type: "MATCH_COMPLETED",
      message: "Third-shot drop clinic completed on Indoor Arena B",
      timestamp: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    },
  ];

  return { courts, bookings, activity };
}

const globalForPickleball = globalThis as unknown as {
  __pickleballStore?: PickleballStoreState;
};

function getStore(): PickleballStoreState {
  if (!globalForPickleball.__pickleballStore) {
    globalForPickleball.__pickleballStore = createInitialState();
  }
  return globalForPickleball.__pickleballStore;
}

export function resetPickleballStore(): void {
  globalForPickleball.__pickleballStore = createInitialState();
}

export class DomainError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function getDashboardData(filters?: {
  status?: string;
  courtId?: string;
}): DashboardData {
  const store = getStore();

  let bookings = [...store.bookings];
  if (filters?.status && filters.status !== "ALL") {
    bookings = bookings.filter((b) => b.status === filters.status);
  }
  if (filters?.courtId && filters.courtId !== "ALL") {
    bookings = bookings.filter((b) => b.courtId === filters.courtId);
  }

  bookings.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const upcomingCount = store.bookings.filter(
    (b) => b.status === "CONFIRMED" || b.status === "CHECKED_IN"
  ).length;
  const availableCourts = store.courts.filter((c) => c.status === "AVAILABLE").length;
  const completedCount = store.bookings.filter((b) => b.status === "COMPLETED").length;

  return {
    kpis: {
      upcomingBookings: upcomingCount,
      availableCourts,
      totalCourts: store.courts.length,
      hoursPlayedThisWeek: 6.5 + completedCount,
      clubRating: 4.15,
      winRatePercent: 68,
    },
    courts: [...store.courts],
    bookings,
    activity: [...store.activity].slice(0, 10),
    availableTimeSlots: TIME_SLOTS,
  };
}

export function listBookings(filters?: { status?: string; courtId?: string }): Booking[] {
  return getDashboardData(filters).bookings;
}

export function listCourts(filters?: {
  search?: string;
  surface?: string;
  status?: string;
  indoor?: boolean;
}): Court[] {
  const store = getStore();
  let courts = [...store.courts];

  if (filters?.search?.trim()) {
    const q = filters.search.trim().toLowerCase();
    courts = courts.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.surface.toLowerCase().includes(q)
    );
  }
  if (filters?.surface && filters.surface !== "ALL") {
    courts = courts.filter((c) => c.surface === filters.surface);
  }
  if (filters?.status && filters.status !== "ALL") {
    courts = courts.filter((c) => c.status === filters.status);
  }
  if (typeof filters?.indoor === "boolean") {
    courts = courts.filter((c) => c.indoor === filters.indoor);
  }

  return courts;
}

export function createCourt(input: CreateCourtInput): Court {
  const store = getStore();

  const name = String(input?.name ?? "").trim();
  const surface = input?.surface;
  const indoor = input?.indoor;
  const hasLights = input?.hasLights;
  const hourlyRate = Number(input?.hourlyRate);
  const status = input?.status ?? "AVAILABLE";
  const nextAvailableSlot =
    typeof input?.nextAvailableSlot === "string" && input.nextAvailableSlot.trim()
      ? input.nextAvailableSlot.trim()
      : status === "MAINTENANCE"
        ? "Under maintenance"
        : TIME_SLOTS[0];

  if (name.length < 2) {
    throw new DomainError("Court name must be at least 2 characters.", 400);
  }
  if (store.courts.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
    throw new DomainError(`A court named "${name}" already exists.`, 409);
  }
  if (!VALID_COURT_SURFACES.includes(surface)) {
    throw new DomainError("Invalid court surface selected.", 400);
  }
  if (typeof indoor !== "boolean") {
    throw new DomainError("Indoor flag must be a boolean.", 400);
  }
  if (typeof hasLights !== "boolean") {
    throw new DomainError("Lights flag must be a boolean.", 400);
  }
  if (!Number.isFinite(hourlyRate) || hourlyRate <= 0) {
    throw new DomainError("Hourly rate must be a positive number.", 400);
  }
  if (!VALID_COURT_STATUSES.includes(status)) {
    throw new DomainError("Invalid court status selected.", 400);
  }

  const court: Court = {
    id: `court-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    surface,
    indoor,
    hasLights,
    hourlyRate: Math.round(hourlyRate * 100) / 100,
    status,
    nextAvailableSlot,
  };

  store.courts.push(court);
  return court;
}

export function updateCourt(id: string, input: UpdateCourtInput): Court {
  const store = getStore();
  const courtId = String(id ?? "").trim();
  if (!courtId) {
    throw new DomainError("Court ID is required.", 400);
  }

  const court = store.courts.find((c) => c.id === courtId);
  if (!court) {
    throw new DomainError("Court not found.", 404);
  }

  const nextName = input.name !== undefined ? String(input.name).trim() : court.name;
  const nextSurface = input.surface !== undefined ? input.surface : court.surface;
  const nextIndoor = input.indoor !== undefined ? input.indoor : court.indoor;
  const nextHasLights = input.hasLights !== undefined ? input.hasLights : court.hasLights;
  const nextHourlyRate =
    input.hourlyRate !== undefined ? Number(input.hourlyRate) : court.hourlyRate;
  const nextStatus = input.status !== undefined ? input.status : court.status;
  const nextAvailableSlot =
    input.nextAvailableSlot !== undefined
      ? String(input.nextAvailableSlot).trim()
      : court.nextAvailableSlot;

  if (nextName.length < 2) {
    throw new DomainError("Court name must be at least 2 characters.", 400);
  }
  if (
    store.courts.some(
      (c) => c.id !== court.id && c.name.toLowerCase() === nextName.toLowerCase()
    )
  ) {
    throw new DomainError(`A court named "${nextName}" already exists.`, 409);
  }
  if (!VALID_COURT_SURFACES.includes(nextSurface)) {
    throw new DomainError("Invalid court surface selected.", 400);
  }
  if (typeof nextIndoor !== "boolean") {
    throw new DomainError("Indoor flag must be a boolean.", 400);
  }
  if (typeof nextHasLights !== "boolean") {
    throw new DomainError("Lights flag must be a boolean.", 400);
  }
  if (!Number.isFinite(nextHourlyRate) || nextHourlyRate <= 0) {
    throw new DomainError("Hourly rate must be a positive number.", 400);
  }
  if (!VALID_COURT_STATUSES.includes(nextStatus)) {
    throw new DomainError("Invalid court status selected.", 400);
  }
  if (!nextAvailableSlot) {
    throw new DomainError("Next available slot cannot be empty.", 400);
  }

  court.name = nextName;
  court.surface = nextSurface;
  court.indoor = nextIndoor;
  court.hasLights = nextHasLights;
  court.hourlyRate = Math.round(nextHourlyRate * 100) / 100;
  court.status = nextStatus;
  court.nextAvailableSlot = nextAvailableSlot;

  for (const booking of store.bookings) {
    if (booking.courtId === court.id) {
      booking.courtName = court.name;
    }
  }

  return { ...court };
}

export function deleteCourt(id: string): Court {
  const store = getStore();
  const courtId = String(id ?? "").trim();
  if (!courtId) {
    throw new DomainError("Court ID is required.", 400);
  }

  const index = store.courts.findIndex((c) => c.id === courtId);
  if (index === -1) {
    throw new DomainError("Court not found.", 404);
  }

  const [removed] = store.courts.splice(index, 1);
  return removed;
}

export function createBooking(input: CreateBookingInput): Booking {
  const store = getStore();

  const courtId = String(input.courtId || "").trim();
  const playerName = String(input.playerName || "").trim();
  const date = String(input.date || "").trim();
  const timeSlot = String(input.timeSlot || "").trim();
  const matchType = input.matchType;
  const playersCount = Number(input.playersCount);
  const notes = typeof input.notes === "string" ? input.notes.trim() : undefined;

  if (!playerName || playerName.length < 2) {
    throw new DomainError("Player name must be at least 2 characters.", 400);
  }
  if (!courtId) {
    throw new DomainError("Please select a court.", 400);
  }
  const court = store.courts.find((c) => c.id === courtId);
  if (!court) {
    throw new DomainError("Selected court was not found.", 404);
  }
  if (court.status === "MAINTENANCE") {
    throw new DomainError(`${court.name} is currently under maintenance.`, 409);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new DomainError("Date must be in YYYY-MM-DD format.", 400);
  }
  if (!TIME_SLOTS.includes(timeSlot)) {
    throw new DomainError("Please select a valid time slot.", 400);
  }
  if (!VALID_MATCH_TYPES.includes(matchType)) {
    throw new DomainError("Invalid match type selected.", 400);
  }
  if (!Number.isInteger(playersCount) || playersCount < 1 || playersCount > 4) {
    throw new DomainError("Players count must be between 1 and 4.", 400);
  }

  const conflict = store.bookings.find(
    (b) =>
      b.courtId === courtId &&
      b.date === date &&
      b.timeSlot === timeSlot &&
      b.status !== "CANCELLED"
  );
  if (conflict) {
    throw new DomainError(
      `${court.name} is already booked on ${date} for ${timeSlot}.`,
      409
    );
  }

  const booking: Booking = {
    id: `bk-${Date.now().toString(36)}`,
    courtId: court.id,
    courtName: court.name,
    playerName,
    date,
    timeSlot,
    matchType,
    playersCount,
    status: "CONFIRMED",
    notes: notes || undefined,
    createdAt: new Date().toISOString(),
  };

  store.bookings.unshift(booking);
  store.activity.unshift({
    id: `act-${Date.now().toString(36)}`,
    type: "BOOKING_CREATED",
    message: `${playerName} booked ${court.name} (${date} · ${timeSlot})`,
    timestamp: new Date().toISOString(),
  });

  return booking;
}

export function updateBookingStatus(
  id: string,
  action: "check_in" | "cancel" | "complete"
): Booking {
  const store = getStore();
  const booking = store.bookings.find((b) => b.id === id);
  if (!booking) {
    throw new DomainError("Booking not found.", 404);
  }

  const nextStatusMap: Record<"check_in" | "cancel" | "complete", BookingStatus> = {
    check_in: "CHECKED_IN",
    cancel: "CANCELLED",
    complete: "COMPLETED",
  };

  const nextStatus = nextStatusMap[action];
  if (!nextStatus) {
    throw new DomainError("Unsupported booking action.", 400);
  }

  if (booking.status === "CANCELLED") {
    throw new DomainError("Cancelled bookings cannot be updated.", 400);
  }
  if (booking.status === "COMPLETED" && action !== "complete") {
    throw new DomainError("Completed bookings cannot be modified.", 400);
  }

  booking.status = nextStatus;

  const court = store.courts.find((c) => c.id === booking.courtId);
  if (court && court.status !== "MAINTENANCE") {
    court.status = action === "check_in" ? "OCCUPIED" : "AVAILABLE";
  }

  const activityType =
    action === "check_in"
      ? "CHECKED_IN"
      : action === "cancel"
        ? "BOOKING_CANCELLED"
        : "MATCH_COMPLETED";

  const verb =
    action === "check_in"
      ? "checked in on"
      : action === "cancel"
        ? "cancelled booking on"
        : "completed match on";

  store.activity.unshift({
    id: `act-${Date.now().toString(36)}`,
    type: activityType,
    message: `${booking.playerName} ${verb} ${booking.courtName}`,
    timestamp: new Date().toISOString(),
  });

  return booking;
}
