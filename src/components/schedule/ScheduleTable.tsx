"use client";

import React from "react";
import type { ScheduleSession, ScheduleStatus } from "@/lib/schedule/types";

export interface ScheduleTableProps {
  sessions: ScheduleSession[];
  busyId: string | null;
  onEdit: (session: ScheduleSession) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: ScheduleStatus) => void;
  onEnroll: (id: string, action: "enroll" | "unenroll") => void;
}

function getStatusBadge(status: ScheduleStatus) {
  switch (status) {
    case "SCHEDULED":
      return "bg-sky-500/15 text-sky-700 border-sky-500/30 dark:text-sky-300";
    case "IN_PROGRESS":
      return "bg-emerald-500/15 text-emerald-700 border-emerald-500/30 dark:text-emerald-300";
    case "COMPLETED":
      return "bg-slate-500/15 text-slate-700 border-slate-500/30 dark:text-slate-300";
    case "CANCELLED":
      return "bg-rose-500/15 text-rose-700 border-rose-500/30 dark:text-rose-300";
  }
}

export function ScheduleTable({
  sessions,
  busyId,
  onEdit,
  onDelete,
  onStatusChange,
  onEnroll,
}: ScheduleTableProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
              <th className="px-4 py-3 font-semibold">Session</th>
              <th className="px-4 py-3 font-semibold">Court & Time</th>
              <th className="px-4 py-3 font-semibold">Coach / Level</th>
              <th className="px-4 py-3 font-semibold">Enrollment</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
            {sessions.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-sm text-slate-500 dark:text-slate-400"
                >
                  No schedule sessions match the current filters.
                </td>
              </tr>
            ) : (
              sessions.map((session) => {
                const isBusy = busyId === session.id;
                const isFull = session.enrolledCount >= session.capacity;
                const isTerminal =
                  session.status === "COMPLETED" ||
                  session.status === "CANCELLED";

                return (
                  <tr
                    key={session.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                  >
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {session.title}
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                        <span>{session.category}</span>
                        <span>·</span>
                        <span>{session.recurrence}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-800 dark:text-slate-200">
                        {session.courtName}
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {session.date} · {session.timeSlot}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-800 dark:text-slate-200">
                        {session.coachName}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {session.skillLevel}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {session.enrolledCount}/{session.capacity}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={isBusy || isTerminal || session.enrolledCount <= 0}
                            onClick={() => onEnroll(session.id, "unenroll")}
                            className="rounded border border-slate-300 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                            title="Remove 1 player"
                          >
                            -1
                          </button>
                          <button
                            type="button"
                            disabled={isBusy || isTerminal || isFull}
                            onClick={() => onEnroll(session.id, "enroll")}
                            className="rounded border border-emerald-500/40 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 hover:bg-emerald-500/20 disabled:opacity-40 dark:text-emerald-300"
                            title="Enroll 1 player"
                          >
                            +1
                          </button>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${getStatusBadge(
                          session.status
                        )}`}
                      >
                        {session.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                        {session.status === "SCHEDULED" && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              onStatusChange(session.id, "IN_PROGRESS")
                            }
                            className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2 py-1 text-[11px] font-medium text-emerald-700 hover:bg-emerald-500/20 disabled:opacity-50 dark:text-emerald-300"
                          >
                            Start
                          </button>
                        )}
                        {session.status === "IN_PROGRESS" && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              onStatusChange(session.id, "COMPLETED")
                            }
                            className="rounded-lg border border-sky-500/40 bg-sky-500/10 px-2 py-1 text-[11px] font-medium text-sky-700 hover:bg-sky-500/20 disabled:opacity-50 dark:text-sky-300"
                          >
                            Complete
                          </button>
                        )}
                        {(session.status === "SCHEDULED" ||
                          session.status === "IN_PROGRESS") && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              onStatusChange(session.id, "CANCELLED")
                            }
                            className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-2 py-1 text-[11px] font-medium text-amber-700 hover:bg-amber-500/20 disabled:opacity-50 dark:text-amber-300"
                          >
                            Cancel
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onEdit(session)}
                          className="rounded-lg border border-slate-300 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onDelete(session.id)}
                          className="rounded-lg border border-rose-500/40 px-2 py-1 text-[11px] font-medium text-rose-600 hover:bg-rose-500/10 disabled:opacity-50 dark:text-rose-400"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
