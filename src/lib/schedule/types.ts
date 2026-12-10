export type ScheduleCategory =
  | "Open Play"
  | "Clinic"
  | "League"
  | "Coaching"
  | "Maintenance"
  | "Private Event";

export type SkillLevel =
  | "All Levels"
  | "Beginner"
  | "Intermediate"
  | "Advanced"
  | "Pro";

export type RecurrencePattern = "ONCE" | "DAILY" | "WEEKLY";

export type ScheduleStatus =
  | "SCHEDULED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

export interface ScheduleSession {
  id: string;
  title: string;
  category: ScheduleCategory;
  courtId: string;
  courtName: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g. "09:00 - 10:00"
  coachName: string;
  skillLevel: SkillLevel;
  capacity: number;
  enrolledCount: number;
  recurrence: RecurrencePattern;
  status: ScheduleStatus;
  notes?: string;
  createdAt: string;
}

export interface ScheduleSummary {
  totalSessions: number;
  scheduledCount: number;
  inProgressCount: number;
  completedCount: number;
  totalEnrolled: number;
  totalCapacity: number;
  utilizationPercent: number;
}

export interface CreateScheduleSessionInput {
  title: string;
  category: ScheduleCategory;
  courtId: string;
  date: string;
  timeSlot: string;
  coachName: string;
  skillLevel: SkillLevel;
  capacity: number;
  enrolledCount?: number;
  recurrence?: RecurrencePattern;
  status?: ScheduleStatus;
  notes?: string;
}

export interface UpdateScheduleSessionInput {
  title?: string;
  category?: ScheduleCategory;
  courtId?: string;
  date?: string;
  timeSlot?: string;
  coachName?: string;
  skillLevel?: SkillLevel;
  capacity?: number;
  enrolledCount?: number;
  recurrence?: RecurrencePattern;
  status?: ScheduleStatus;
  notes?: string;
}
