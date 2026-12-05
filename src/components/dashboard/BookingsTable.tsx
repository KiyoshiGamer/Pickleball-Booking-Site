"use client";

import React from "react";
import type { Booking, BookingStatus, Court } from "@/lib/pickleball/types";

interface BookingsTableProps {
  bookings: Booking[];
  courts: Court[];
  statusFilter: string;
  courtFilter: string;
  busyId: string | null;
  onStatusFilterChange: (status: string) => void;
  onCourtFilterChange: (courtId: string) => void;
  onAction: (bookingId: string, action: "check_in" | "cancel" | "complete") => void;
}

const BOOKING_BADGE: Record<BookingStatus, string> = {
  CONFIRMED:
    "bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300",
  CHECKED_IN:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
  COMPLETED:
    "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  CANCELLED:
    "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
};

export function BookingsTable({
  bookings,
  courts,
  statusFilter,
  courtFilter,
  busyId,
  onStatusFilterChange,
  onCourtFilterChange,
  onAction,
}: BookingsTableProps) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Court Reservations
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Check in players, complete matches, or cancel reservations
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="ALL">All Statuses</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="CHECKED_IN">Checked In</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

          <select
            aria-label="Filter by court"
            value={courtFilter}
            onChange={(e) => onCourtFilterChange(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="ALL">All Courts</option>
            {courts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 py-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
          No bookings match the selected filters.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="pb-2.5 pr-4 font-semibold">Player</th>
                <th className="pb-2.5 pr-4 font-semibold">Court</th>
                <th className="pb-2.5 pr-4 font-semibold">Schedule</th>
                <th className="pb-2.5 pr-4 font-semibold">Match</th>
                <th className="pb-2.5 pr-4 font-semibold">Status</th>
                <th className="pb-2.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {bookings.map((b) => {
                const isBusy = busyId === b.id;
                return (
                  <tr key={b.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-950/40">
                    <td className="py-3 pr-4">
                      <div className="font-medium text-slate-900 dark:text-slate-100">
                        {b.playerName}
                      </div>
                      {b.notes && (
                        <div className="text-xs text-slate-500 dark:text-slate-400">{b.notes}</div>
                      )}
                    </td>
                    <td className="py-3 pr-4 text-slate-700 dark:text-slate-300">
                      {b.courtName}
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-600 dark:text-slate-400">
                      <div className="font-medium text-slate-800 dark:text-slate-200">{b.date}</div>
                      <div>{b.timeSlot}</div>
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-600 dark:text-slate-400">
                      {b.matchType} · {b.playersCount}p
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${BOOKING_BADGE[b.status]}`}
                      >
                        {b.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        {b.status === "CONFIRMED" && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => onAction(b.id, "check_in")}
                            className="rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                          >
                            Check In
                          </button>
                        )}
                        {b.status === "CHECKED_IN" && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => onAction(b.id, "complete")}
                            className="rounded-md bg-sky-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-sky-700 disabled:opacity-50"
                          >
                            Complete
                          </button>
                        )}
                        {(b.status === "CONFIRMED" || b.status === "CHECKED_IN") && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => onAction(b.id, "cancel")}
                            className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
