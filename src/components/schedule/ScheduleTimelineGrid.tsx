"use client";

import React from "react";
import type { Booking, Court } from "@/lib/pickleball/types";
import type { ScheduleSession } from "@/lib/schedule/types";

export interface ScheduleTimelineGridProps {
  date: string;
  courts: Court[];
  timeSlots: string[];
  sessions: ScheduleSession[];
  bookings: Booking[];
  onSelectSession: (session: ScheduleSession) => void;
  onCreateAtSlot: (courtId: string, timeSlot: string) => void;
}

function getCategoryStyle(category: ScheduleSession["category"], status: ScheduleSession["status"]) {
  if (status === "CANCELLED") {
    return "border-slate-300 bg-slate-100/80 text-slate-500 line-through dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-400";
  }
  switch (category) {
    case "Open Play":
      return "border-emerald-500/40 bg-emerald-500/15 text-emerald-900 dark:text-emerald-200";
    case "Clinic":
      return "border-sky-500/40 bg-sky-500/15 text-sky-900 dark:text-sky-200";
    case "League":
      return "border-violet-500/40 bg-violet-500/15 text-violet-900 dark:text-violet-200";
    case "Coaching":
      return "border-amber-500/40 bg-amber-500/15 text-amber-900 dark:text-amber-200";
    case "Maintenance":
      return "border-rose-500/40 bg-rose-500/15 text-rose-900 dark:text-rose-200";
    default:
      return "border-indigo-500/40 bg-indigo-500/15 text-indigo-900 dark:text-indigo-200";
  }
}

export function ScheduleTimelineGrid({
  date,
  courts,
  timeSlots,
  sessions,
  bookings,
  onSelectSession,
  onCreateAtSlot,
}: ScheduleTimelineGridProps) {
  const daySessions = sessions.filter((s) => s.date === date);
  const dayBookings = bookings.filter(
    (b) => b.date === date && b.status !== "CANCELLED"
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Daily Court Schedule Grid ({date})
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Click any session to edit, or click an open slot to schedule a new event.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-medium text-emerald-700 dark:text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Open Play
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/15 px-2.5 py-0.5 font-medium text-sky-700 dark:text-sky-300">
            <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
            Clinic
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/15 px-2.5 py-0.5 font-medium text-violet-700 dark:text-violet-300">
            <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />
            League
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-500/15 px-2.5 py-0.5 font-medium text-slate-700 dark:text-slate-300">
            <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
            Player Booking
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 dark:border-slate-800 dark:bg-slate-950/60">
              <th className="w-36 px-4 py-3 font-semibold text-slate-600 dark:text-slate-300">
                Time Slot
              </th>
              {courts.map((court) => (
                <th
                  key={court.id}
                  className="min-w-[155px] px-3 py-3 font-semibold text-slate-700 dark:text-slate-200"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate">{court.name}</span>
                    {court.status === "MAINTENANCE" && (
                      <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-medium text-rose-600 dark:text-rose-300">
                        Maint
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] font-normal text-slate-400">
                    {court.surface} · {court.indoor ? "Indoor" : "Outdoor"}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
            {timeSlots.map((slot) => (
              <tr
                key={slot}
                className="hover:bg-slate-50/50 dark:hover:bg-slate-900/40"
              >
                <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {slot}
                </td>
                {courts.map((court) => {
                  const session = daySessions.find(
                    (s) =>
                      s.courtId === court.id &&
                      s.timeSlot === slot &&
                      s.status !== "CANCELLED"
                  );
                  const booking = dayBookings.find(
                    (b) => b.courtId === court.id && b.timeSlot === slot
                  );

                  return (
                    <td key={court.id} className="px-2 py-2 align-top">
                      {session ? (
                        <button
                          type="button"
                          onClick={() => onSelectSession(session)}
                          className={`w-full rounded-xl border p-2 text-left transition hover:brightness-95 dark:hover:brightness-110 ${getCategoryStyle(
                            session.category,
                            session.status
                          )}`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="truncate font-semibold">
                              {session.title}
                            </span>
                          </div>
                          <div className="mt-1 flex items-center justify-between text-[10px] opacity-85">
                            <span>{session.coachName}</span>
                            <span>
                              {session.enrolledCount}/{session.capacity}
                            </span>
                          </div>
                        </button>
                      ) : booking ? (
                        <div className="w-full rounded-xl border border-slate-300/80 bg-slate-100/90 p-2 text-slate-700 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200">
                          <div className="truncate font-semibold">
                            {booking.playerName}
                          </div>
                          <div className="mt-1 flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400">
                            <span>{booking.matchType}</span>
                            <span>{booking.status}</span>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onCreateAtSlot(court.id, slot)}
                          className="flex h-12 w-full items-center justify-center rounded-xl border border-dashed border-slate-200 text-[11px] font-medium text-slate-400 transition hover:border-emerald-500/60 hover:bg-emerald-50/60 hover:text-emerald-700 dark:border-slate-800 dark:text-slate-500 dark:hover:border-emerald-500/50 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-300"
                        >
                          + Schedule
                        </button>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
