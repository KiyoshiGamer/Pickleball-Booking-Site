import { DomainError, listBookings, listCourts } from "@/lib/pickleball/store";
import type {
  CreateScheduleSessionInput,
  RecurrencePattern,
  ScheduleCategory,
  ScheduleSession,
  ScheduleStatus,
  ScheduleSummary,
  SkillLevel,
  UpdateScheduleSessionInput,
} from "./types";

export const SCHEDULE_TIME_SLOTS = [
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

export const VALID_SCHEDULE_CATEGORIES: ScheduleCategory[] = [
  "Open Play",
  "Clinic",
  "League",
  "Coaching",
  "Maintenance",
  "Private Event",
];

export const VALID_SKILL_LEVELS: SkillLevel[] = [
  "All Levels",
  "Beginner",
  "Intermediate",
  "Advanced",
  "Pro",
];

export const VALID_RECURRENCE_PATTERNS: RecurrencePattern[] = [
  "ONCE",
  "DAILY",
  "WEEKLY",
];

export const VALID_SCHEDULE_STATUSES: ScheduleStatus[] = [
  "SCHEDULED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
];

interface ScheduleStoreState {
  sessions: ScheduleSession[];
}

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function getTomorrowIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

function createInitialState(): ScheduleStoreState {
  const today = getTodayIso();
  const tomorrow = getTomorrowIso();

  const sessions: ScheduleSession[] = [
    {
      id: "sch-101",
      title: "Morning Open Play Mixer",
      category: "Open Play",
      courtId: "court-1",
      courtName: "Championship Court 1",
      date: today,
      timeSlot: "09:00 - 10:00",
      coachName: "Coach Samira",
      skillLevel: "All Levels",
      capacity: 8,
      enrolledCount: 6,
      recurrence: "DAILY",
      status: "COMPLETED",
      notes: "Rotating paddle stack format, balls provided.",
      createdAt: new Date(Date.now() - 1000 * 60 * 300).toISOString(),
    },
    {
      id: "sch-102",
      title: "Third-Shot Drop & Dink Clinic",
      category: "Clinic",
      courtId: "court-3",
      courtName: "Indoor Arena A",
      date: today,
      timeSlot: "16:00 - 17:00",
      coachName: "Coach Marcus",
      skillLevel: "Intermediate",
      capacity: 6,
      enrolledCount: 5,
      recurrence: "WEEKLY",
      status: "SCHEDULED",
      notes: "Focus on soft game resets and kitchen line footwork.",
      createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    },
    {
      id: "sch-103",
      title: "Evening DUPR 4.0+ League",
      category: "League",
      courtId: "court-4",
      courtName: "Indoor Arena B",
      date: today,
      timeSlot: "18:00 - 19:00",
      coachName: "Elena Brooks",
      skillLevel: "Advanced",
      capacity: 8,
      enrolledCount: 8,
      recurrence: "WEEKLY",
      status: "SCHEDULED",
      notes: "Weekly ladder round-robin. Check in 10 mins early.",
      createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    },
    {
      id: "sch-104",
      title: "Beginner Fundamentals & Scoring",
      category: "Coaching",
      courtId: "court-1",
      courtName: "Championship Court 1",
      date: tomorrow,
      timeSlot: "10:00 - 11:00",
      coachName: "Coach Samira",
      skillLevel: "Beginner",
      capacity: 6,
      enrolledCount: 3,
      recurrence: "WEEKLY",
      status: "SCHEDULED",
      notes: "Loaner paddles available at front desk.",
      createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    },
    {
      id: "sch-105",
      title: "Net Tension & Surface Inspection",
      category: "Maintenance",
      courtId: "court-5",
      courtName: "Garden Practice Court",
      date: today,
      timeSlot: "14:00 - 15:00",
      coachName: "Facility Ops",
      skillLevel: "All Levels",
      capacity: 1,
      enrolledCount: 1,
      recurrence: "ONCE",
      status: "IN_PROGRESS",
      notes: "Routine surface wash and center strap calibration.",
      createdAt: new Date(Date.now() - 1000 * 60 * 40).toISOString(),
    },
  ];

  return { sessions };
}

const globalForSchedule = globalThis as unknown as {
  __pickleballScheduleStore?: ScheduleStoreState;
};

function getStore(): ScheduleStoreState {
  if (!globalForSchedule.__pickleballScheduleStore) {
    globalForSchedule.__pickleballScheduleStore = createInitialState();
  }
  return globalForSchedule.__pickleballScheduleStore;
}

export function resetScheduleStore(): void {
  globalForSchedule.__pickleballScheduleStore = createInitialState();
}

function isActiveStatus(status: ScheduleStatus): boolean {
  return status === "SCHEDULED" || status === "IN_PROGRESS";
}

function assertValidDate(date: string): void {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new DomainError("Date must be in YYYY-MM-DD format.", 400);
  }
}

function assertNoConflict(
  courtId: string,
  date: string,
  timeSlot: string,
  excludeSessionId?: string
): void {
  const store = getStore();
  const conflictingSession = store.sessions.find(
    (s) =>
      s.id !== excludeSessionId &&
      s.courtId === courtId &&
      s.date === date &&
      s.timeSlot === timeSlot &&
      isActiveStatus(s.status)
  );
  if (conflictingSession) {
    throw new DomainError(
      `${conflictingSession.courtName} already has "${conflictingSession.title}" scheduled for ${date} (${timeSlot}).`,
      409
    );
  }

  const conflictingBooking = listBookings().find(
    (b) =>
      b.courtId === courtId &&
      b.date === date &&
      b.timeSlot === timeSlot &&
      (b.status === "CONFIRMED" || b.status === "CHECKED_IN")
  );
  if (conflictingBooking) {
    throw new DomainError(
      `${conflictingBooking.courtName} already has a court booking for ${conflictingBooking.playerName} on ${date} (${timeSlot}).`,
      409
    );
  }
}

export function listScheduleSessions(filters?: {
  date?: string;
  courtId?: string;
  category?: string;
  status?: string;
  search?: string;
}): ScheduleSession[] {
  const store = getStore();
  let items = [...store.sessions];

  if (filters?.date && filters.date !== "ALL") {
    items = items.filter((s) => s.date === filters.date);
  }
  if (filters?.courtId && filters.courtId !== "ALL") {
    items = items.filter((s) => s.courtId === filters.courtId);
  }
  if (filters?.category && filters.category !== "ALL") {
    items = items.filter((s) => s.category === filters.category);
  }
  if (filters?.status && filters.status !== "ALL") {
    items = items.filter((s) => s.status === filters.status);
  }
  if (filters?.search?.trim()) {
    const q = filters.search.trim().toLowerCase();
    items = items.filter((s) =>
      `${s.title} ${s.coachName} ${s.courtName} ${s.category} ${s.skillLevel}`
        .toLowerCase()
        .includes(q)
    );
  }

  items.sort((a, b) => {
    const dateCmp = a.date.localeCompare(b.date);
    if (dateCmp !== 0) return dateCmp;
    return a.timeSlot.localeCompare(b.timeSlot);
  });

  return items;
}

export function getScheduleSessionById(id: string): ScheduleSession | undefined {
  return getStore().sessions.find((s) => s.id === id);
}

export function getScheduleSummary(date?: string): ScheduleSummary {
  const sessions = listScheduleSessions(date ? { date } : undefined);
  const active = sessions.filter((s) => s.status !== "CANCELLED");
  const scheduledCount = sessions.filter((s) => s.status === "SCHEDULED").length;
  const inProgressCount = sessions.filter((s) => s.status === "IN_PROGRESS").length;
  const completedCount = sessions.filter((s) => s.status === "COMPLETED").length;

  const totalEnrolled = active.reduce((sum, s) => sum + s.enrolledCount, 0);
  const totalCapacity = active.reduce((sum, s) => sum + s.capacity, 0);
  const utilizationPercent =
    totalCapacity > 0 ? Math.round((totalEnrolled / totalCapacity) * 100) : 0;

  return {
    totalSessions: sessions.length,
    scheduledCount,
    inProgressCount,
    completedCount,
    totalEnrolled,
    totalCapacity,
    utilizationPercent,
  };
}

export function createScheduleSession(
  input: CreateScheduleSessionInput
): ScheduleSession {
  const title = input.title?.trim();
  if (!title) {
    throw new DomainError("Session title is required.", 400);
  }

  if (!VALID_SCHEDULE_CATEGORIES.includes(input.category)) {
    throw new DomainError("Invalid schedule category.", 400);
  }

  const court = listCourts().find((c) => c.id === input.courtId);
  if (!court) {
    throw new DomainError("Selected court does not exist.", 400);
  }

  assertValidDate(input.date);

  const timeSlot = input.timeSlot?.trim();
  if (!timeSlot) {
    throw new DomainError("Time slot is required.", 400);
  }

  const coachName = input.coachName?.trim();
  if (!coachName) {
    throw new DomainError("Coach or host name is required.", 400);
  }

  if (!VALID_SKILL_LEVELS.includes(input.skillLevel)) {
    throw new DomainError("Invalid skill level.", 400);
  }

  const capacity = Number(input.capacity);
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 32) {
    throw new DomainError("Capacity must be a whole number between 1 and 32.", 400);
  }

  const enrolledCount =
    input.enrolledCount !== undefined ? Number(input.enrolledCount) : 0;
  if (!Number.isInteger(enrolledCount) || enrolledCount < 0 || enrolledCount > capacity) {
    throw new DomainError(
      "Enrolled count must be between 0 and the session capacity.",
      400
    );
  }

  const recurrence = input.recurrence ?? "ONCE";
  if (!VALID_RECURRENCE_PATTERNS.includes(recurrence)) {
    throw new DomainError("Invalid recurrence pattern.", 400);
  }

  const status = input.status ?? "SCHEDULED";
  if (!VALID_SCHEDULE_STATUSES.includes(status)) {
    throw new DomainError("Invalid schedule status.", 400);
  }

  if (isActiveStatus(status)) {
    assertNoConflict(court.id, input.date, timeSlot);
  }

  const session: ScheduleSession = {
    id: `sch-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    category: input.category,
    courtId: court.id,
    courtName: court.name,
    date: input.date,
    timeSlot,
    coachName,
    skillLevel: input.skillLevel,
    capacity,
    enrolledCount,
    recurrence,
    status,
    notes: input.notes?.trim() || undefined,
    createdAt: new Date().toISOString(),
  };

  getStore().sessions.push(session);
  return session;
}

export function updateScheduleSession(
  id: string,
  input: UpdateScheduleSessionInput
): ScheduleSession {
  const store = getStore();
  const idx = store.sessions.findIndex((s) => s.id === id);
  if (idx === -1) {
    throw new DomainError("Schedule session not found.", 404);
  }

  const existing = store.sessions[idx];

  const nextTitle = input.title !== undefined ? input.title.trim() : existing.title;
  if (!nextTitle) {
    throw new DomainError("Session title cannot be empty.", 400);
  }

  const nextCategory = input.category ?? existing.category;
  if (!VALID_SCHEDULE_CATEGORIES.includes(nextCategory)) {
    throw new DomainError("Invalid schedule category.", 400);
  }

  let nextCourtId = existing.courtId;
  let nextCourtName = existing.courtName;
  if (input.courtId !== undefined && input.courtId !== existing.courtId) {
    const court = listCourts().find((c) => c.id === input.courtId);
    if (!court) {
      throw new DomainError("Selected court does not exist.", 400);
    }
    nextCourtId = court.id;
    nextCourtName = court.name;
  }

  const nextDate = input.date ?? existing.date;
  assertValidDate(nextDate);

  const nextTimeSlot =
    input.timeSlot !== undefined ? input.timeSlot.trim() : existing.timeSlot;
  if (!nextTimeSlot) {
    throw new DomainError("Time slot cannot be empty.", 400);
  }

  const nextCoach =
    input.coachName !== undefined ? input.coachName.trim() : existing.coachName;
  if (!nextCoach) {
    throw new DomainError("Coach or host name cannot be empty.", 400);
  }

  const nextSkillLevel = input.skillLevel ?? existing.skillLevel;
  if (!VALID_SKILL_LEVELS.includes(nextSkillLevel)) {
    throw new DomainError("Invalid skill level.", 400);
  }

  const nextCapacity =
    input.capacity !== undefined ? Number(input.capacity) : existing.capacity;
  if (!Number.isInteger(nextCapacity) || nextCapacity < 1 || nextCapacity > 32) {
    throw new DomainError("Capacity must be a whole number between 1 and 32.", 400);
  }

  const nextEnrolled =
    input.enrolledCount !== undefined
      ? Number(input.enrolledCount)
      : Math.min(existing.enrolledCount, nextCapacity);
  if (
    !Number.isInteger(nextEnrolled) ||
    nextEnrolled < 0 ||
    nextEnrolled > nextCapacity
  ) {
    throw new DomainError(
      "Enrolled count must be between 0 and the session capacity.",
      400
    );
  }

  const nextRecurrence = input.recurrence ?? existing.recurrence;
  if (!VALID_RECURRENCE_PATTERNS.includes(nextRecurrence)) {
    throw new DomainError("Invalid recurrence pattern.", 400);
  }

  const nextStatus = input.status ?? existing.status;
  if (!VALID_SCHEDULE_STATUSES.includes(nextStatus)) {
    throw new DomainError("Invalid schedule status.", 400);
  }

  if (isActiveStatus(nextStatus)) {
    assertNoConflict(nextCourtId, nextDate, nextTimeSlot, id);
  }

  const updated: ScheduleSession = {
    ...existing,
    title: nextTitle,
    category: nextCategory,
    courtId: nextCourtId,
    courtName: nextCourtName,
    date: nextDate,
    timeSlot: nextTimeSlot,
    coachName: nextCoach,
    skillLevel: nextSkillLevel,
    capacity: nextCapacity,
    enrolledCount: nextEnrolled,
    recurrence: nextRecurrence,
    status: nextStatus,
    notes:
      input.notes !== undefined ? input.notes.trim() || undefined : existing.notes,
  };

  store.sessions[idx] = updated;
  return updated;
}

export function enrollInScheduleSession(id: string): ScheduleSession {
  const session = getScheduleSessionById(id);
  if (!session) {
    throw new DomainError("Schedule session not found.", 404);
  }
  if (session.status === "CANCELLED" || session.status === "COMPLETED") {
    throw new DomainError(
      "Cannot enroll in a completed or cancelled session.",
      400
    );
  }
  if (session.enrolledCount >= session.capacity) {
    throw new DomainError("Session is already at full capacity.", 409);
  }
  return updateScheduleSession(id, { enrolledCount: session.enrolledCount + 1 });
}

export function unenrollFromScheduleSession(id: string): ScheduleSession {
  const session = getScheduleSessionById(id);
  if (!session) {
    throw new DomainError("Schedule session not found.", 404);
  }
  if (session.enrolledCount <= 0) {
    throw new DomainError("Session has no enrolled players to remove.", 400);
  }
  return updateScheduleSession(id, { enrolledCount: session.enrolledCount - 1 });
}

export function deleteScheduleSession(id: string): { deleted: boolean } {
  const store = getStore();
  const idx = store.sessions.findIndex((s) => s.id === id);
  if (idx === -1) {
    throw new DomainError("Schedule session not found.", 404);
  }
  store.sessions.splice(idx, 1);
  return { deleted: true };
}
