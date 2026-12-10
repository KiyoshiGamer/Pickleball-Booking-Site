"use client";

import React, { useEffect, useState } from "react";
import type { Court } from "@/lib/pickleball/types";
import type {
  RecurrencePattern,
  ScheduleCategory,
  ScheduleSession,
  ScheduleStatus,
  SkillLevel,
} from "@/lib/schedule/types";

export const SCHEDULE_CATEGORIES: ScheduleCategory[] = [
  "Open Play",
  "Clinic",
  "League",
  "Coaching",
  "Maintenance",
  "Private Event",
];

export const SKILL_LEVELS: SkillLevel[] = [
  "All Levels",
  "Beginner",
  "Intermediate",
  "Advanced",
  "Pro",
];

export const RECURRENCE_OPTIONS: RecurrencePattern[] = [
  "ONCE",
  "DAILY",
  "WEEKLY",
];

export const STATUS_OPTIONS: ScheduleStatus[] = [
  "SCHEDULED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
];

export interface ScheduleFormValues {
  title: string;
  category: ScheduleCategory;
  courtId: string;
  date: string;
  timeSlot: string;
  coachName: string;
  skillLevel: SkillLevel;
  capacity: number;
  enrolledCount: number;
  recurrence: RecurrencePattern;
  status: ScheduleStatus;
  notes?: string;
}

export interface ScheduleSessionModalProps {
  open: boolean;
  editingSession: ScheduleSession | null;
  courts: Court[];
  timeSlots: string[];
  defaultDate: string;
  prefill?: { courtId?: string; date?: string; timeSlot?: string } | null;
  onClose: () => void;
  onSave: (values: ScheduleFormValues, editingId?: string) => Promise<void>;
}

export function ScheduleSessionModal({
  open,
  editingSession,
  courts,
  timeSlots,
  defaultDate,
  prefill,
  onClose,
  onSave,
}: ScheduleSessionModalProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ScheduleCategory>("Open Play");
  const [courtId, setCourtId] = useState("");
  const [date, setDate] = useState(defaultDate);
  const [timeSlot, setTimeSlot] = useState(timeSlots[0] || "09:00 - 10:00");
  const [coachName, setCoachName] = useState("");
  const [skillLevel, setSkillLevel] = useState<SkillLevel>("All Levels");
  const [capacity, setCapacity] = useState("8");
  const [enrolledCount, setEnrolledCount] = useState("0");
  const [recurrence, setRecurrence] = useState<RecurrencePattern>("ONCE");
  const [status, setStatus] = useState<ScheduleStatus>("SCHEDULED");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (editingSession) {
      setTitle(editingSession.title);
      setCategory(editingSession.category);
      setCourtId(editingSession.courtId);
      setDate(editingSession.date);
      setTimeSlot(editingSession.timeSlot);
      setCoachName(editingSession.coachName);
      setSkillLevel(editingSession.skillLevel);
      setCapacity(String(editingSession.capacity));
      setEnrolledCount(String(editingSession.enrolledCount));
      setRecurrence(editingSession.recurrence);
      setStatus(editingSession.status);
      setNotes(editingSession.notes || "");
    } else {
      setTitle("");
      setCategory("Open Play");
      setCourtId(prefill?.courtId || courts[0]?.id || "");
      setDate(prefill?.date || defaultDate);
      setTimeSlot(prefill?.timeSlot || timeSlots[2] || timeSlots[0] || "09:00 - 10:00");
      setCoachName("");
      setSkillLevel("All Levels");
      setCapacity("8");
      setEnrolledCount("0");
      setRecurrence("ONCE");
      setStatus("SCHEDULED");
      setNotes("");
    }
  }, [open, editingSession, prefill, courts, timeSlots, defaultDate]);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError("Please enter a session title.");
      return;
    }
    if (!courtId) {
      setError("Please select a court.");
      return;
    }
    if (!coachName.trim()) {
      setError("Please enter a coach or host name.");
      return;
    }

    const parsedCap = Number(capacity);
    const parsedEnrolled = Number(enrolledCount);
    if (!Number.isInteger(parsedCap) || parsedCap < 1 || parsedCap > 32) {
      setError("Capacity must be a whole number between 1 and 32.");
      return;
    }
    if (
      !Number.isInteger(parsedEnrolled) ||
      parsedEnrolled < 0 ||
      parsedEnrolled > parsedCap
    ) {
      setError("Enrolled count must be between 0 and capacity.");
      return;
    }

    setSubmitting(true);
    try {
      await onSave(
        {
          title: title.trim(),
          category,
          courtId,
          date,
          timeSlot,
          coachName: coachName.trim(),
          skillLevel,
          capacity: parsedCap,
          enrolledCount: parsedEnrolled,
          recurrence,
          status,
          notes: notes.trim() || undefined,
        },
        editingSession?.id
      );
      onClose();
    } catch (err: any) {
      setError(err?.message || "Failed to save schedule session.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="schedule-modal-title"
    >
      <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <h2
              id="schedule-modal-title"
              className="text-lg font-semibold text-slate-900 dark:text-white"
            >
              {editingSession ? "Edit Schedule Session" : "Add Schedule Session"}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Assign a court, time slot, coach, and capacity with automatic conflict checks.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Session Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Afternoon Dink & Drop Clinic"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ScheduleCategory)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {SCHEDULE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Court
              </label>
              <select
                value={courtId}
                onChange={(e) => setCourtId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {courts.map((court) => (
                  <option key={court.id} value={court.id}>
                    {court.name} ({court.surface})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Time Slot
              </label>
              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {timeSlots.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Coach / Host
              </label>
              <input
                type="text"
                value={coachName}
                onChange={(e) => setCoachName(e.target.value)}
                placeholder="e.g., Coach Marcus"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Skill Level
              </label>
              <select
                value={skillLevel}
                onChange={(e) => setSkillLevel(e.target.value as SkillLevel)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {SKILL_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Capacity
                </label>
                <input
                  type="number"
                  min={1}
                  max={32}
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Enrolled
                </label>
                <input
                  type="number"
                  min={0}
                  max={32}
                  value={enrolledCount}
                  onChange={(e) => setEnrolledCount(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Recurrence
                </label>
                <select
                  value={recurrence}
                  onChange={(e) => setRecurrence(e.target.value as RecurrencePattern)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  {RECURRENCE_OPTIONS.map((rec) => (
                    <option key={rec} value={rec}>
                      {rec}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ScheduleStatus)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st.replace("_", " ")}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Notes (optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Equipment notes, DUPR requirements, or court setup instructions..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-500 disabled:opacity-50"
            >
              {submitting
                ? "Saving..."
                : editingSession
                ? "Save Changes"
                : "Create Session"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
