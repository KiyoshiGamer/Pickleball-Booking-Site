"use client";

import React from "react";
import type { TournamentKPIs } from "@/lib/tournaments/types";

interface TournamentKpiCardsProps {
  kpis: TournamentKPIs;
}

export function TournamentKpiCards({ kpis }: TournamentKpiCardsProps) {
  const cards = [
    {
      label: "Open Tournaments",
      value: String(kpis.openTournaments),
      subtext: `Out of ${kpis.totalTournaments} scheduled events`,
      accent: "text-emerald-600 dark:text-emerald-400",
      dot: "bg-emerald-500/20 border-emerald-500/40",
    },
    {
      label: "Active Registrations",
      value: String(kpis.totalRegistrations),
      subtext: "Club player & team entries",
      accent: "text-sky-600 dark:text-sky-400",
      dot: "bg-sky-500/20 border-sky-500/40",
    },
    {
      label: "Spots Remaining",
      value: String(kpis.spotsRemaining),
      subtext: "Across all open brackets",
      accent: "text-lime-600 dark:text-lime-400",
      dot: "bg-lime-500/20 border-lime-500/40",
    },
    {
      label: "Bracket Formats",
      value: "4",
      subtext: "Singles, Doubles, Mixed & RR",
      accent: "text-amber-600 dark:text-amber-400",
      dot: "bg-amber-500/20 border-amber-500/40",
    },
  ];

  return (
    <section
      aria-label="Tournament key metrics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {card.label}
            </span>
            <span className={`inline-block h-2.5 w-2.5 rounded-full border ${card.dot}`} />
          </div>
          <p className={`mt-3 text-2xl font-bold tracking-tight ${card.accent}`}>
            {card.value}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{card.subtext}</p>
        </div>
      ))}
    </section>
  );
}
