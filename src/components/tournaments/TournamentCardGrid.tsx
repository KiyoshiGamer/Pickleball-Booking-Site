"use client";

import React from "react";
import type { Tournament, TournamentStatus } from "@/lib/tournaments/types";

interface TournamentCardGridProps {
  tournaments: Tournament[];
  onRegister: (tournament: Tournament) => void;
}

const STATUS_BADGE: Record<TournamentStatus, string> = {
  OPEN: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
  FULL: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
  IN_PROGRESS: "bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300",
  COMPLETED: "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
};

export function TournamentCardGrid({
  tournaments,
  onRegister,
}: TournamentCardGridProps) {
  if (tournaments.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-12 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
        No tournaments match your current filters.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {tournaments.map((t) => {
        const fillPct = Math.min(100, Math.round((t.registeredTeams / t.maxTeams) * 100));
        const isFull = t.status !== "OPEN" || t.registeredTeams >= t.maxTeams;

        return (
          <article
            key={t.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {t.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {t.startDate} · {t.location}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE[t.status]}`}
                >
                  {t.status}
                </span>
              </div>

              {t.description && (
                <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {t.description}
                </p>
              )}

              <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                <span className="rounded-md bg-slate-100 px-2 py-0.5 dark:bg-slate-800">
                  {t.format}
                </span>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 dark:bg-slate-800">
                  DUPR {t.division}
                </span>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 dark:bg-slate-800">
                  Prize: {t.prizePool}
                </span>
              </div>

              <div className="mt-4">
                <div className="mb-1 flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span>
                    {t.registeredTeams} / {t.maxTeams} teams registered
                  </span>
                  <span>{fillPct}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isFull ? "bg-amber-500" : "bg-emerald-500"
                    }`}
                    style={{ width: `${fillPct}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
              <div className="text-xs">
                <span className="font-bold text-slate-900 dark:text-white">
                  ${t.entryFee}
                </span>{" "}
                <span className="text-slate-500 dark:text-slate-400">entry fee</span>
              </div>

              <button
                type="button"
                disabled={isFull}
                onClick={() => onRegister(t)}
                className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 dark:disabled:bg-slate-800"
              >
                {isFull ? "Bracket Full" : "Register Team"}
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
