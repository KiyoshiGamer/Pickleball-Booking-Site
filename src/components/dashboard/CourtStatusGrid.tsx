"use client";

import React from "react";
import type { Court, CourtStatus } from "@/lib/pickleball/types";

interface CourtStatusGridProps {
  courts: Court[];
  onBookCourt: (courtId: string) => void;
}

const STATUS_BADGE: Record<CourtStatus, string> = {
  AVAILABLE:
    "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
  OCCUPIED:
    "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
  MAINTENANCE:
    "bg-slate-200 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700",
};

export function CourtStatusGrid({ courts, onBookCourt }: CourtStatusGridProps) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Live Court Availability
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Select an open court to reserve a 1-hour slot
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {courts.map((court) => {
          const disabled = court.status === "MAINTENANCE";
          return (
            <div
              key={court.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                    {court.name}
                  </h3>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE[court.status]}`}
                  >
                    {court.status}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                  <span className="rounded-md bg-white px-2 py-0.5 shadow-sm dark:bg-slate-900">
                    {court.surface}
                  </span>
                  <span className="rounded-md bg-white px-2 py-0.5 shadow-sm dark:bg-slate-900">
                    {court.indoor ? "Indoor" : "Outdoor"}
                  </span>
                  {court.hasLights && (
                    <span className="rounded-md bg-white px-2 py-0.5 shadow-sm dark:bg-slate-900">
                      Lit
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-200/70 pt-3 dark:border-slate-800">
                <div className="text-xs">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    ${court.hourlyRate}/hr
                  </span>
                  <span className="ml-2 text-slate-500 dark:text-slate-400">
                    Next: {court.nextAvailableSlot}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onBookCourt(court.id)}
                  className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 dark:disabled:bg-slate-800"
                >
                  {disabled ? "Unavailable" : "Book"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
