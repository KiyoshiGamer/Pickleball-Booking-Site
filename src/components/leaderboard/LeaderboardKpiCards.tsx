"use client";

import React from "react";
import type { LeaderboardSummary } from "@/lib/leaderboard/types";

interface LeaderboardKpiCardsProps {
  summary: LeaderboardSummary;
}

export function LeaderboardKpiCards({ summary }: LeaderboardKpiCardsProps) {
  const cards = [
    {
      label: "Total Players",
      value: String(summary.totalPlayers),
      subtext: `${summary.totalMatchesLogged} total matches logged`,
      accent: "text-emerald-600 dark:text-emerald-400",
      dot: "bg-emerald-500/20 border-emerald-500/40",
    },
    {
      label: "Top DUPR Rating",
      value: summary.topRating > 0 ? summary.topRating.toFixed(2) : "—",
      subtext:
        summary.topPlayerName !== "—"
          ? `Held by ${summary.topPlayerName}`
          : "No ranked players",
      accent: "text-sky-600 dark:text-sky-400",
      dot: "bg-sky-500/20 border-sky-500/40",
    },
    {
      label: "Average Win Rate",
      value: `${summary.averageWinRate.toFixed(1)}%`,
      subtext: "Across matching players",
      accent: "text-lime-600 dark:text-lime-400",
      dot: "bg-lime-500/20 border-lime-500/40",
    },
    {
      label: "Active Division",
      value: summary.activeDivision,
      subtext: "Primary leaderboard bracket",
      accent: "text-amber-600 dark:text-amber-400",
      dot: "bg-amber-500/20 border-amber-500/40",
    },
  ];

  return (
    <section
      aria-label="Leaderboard key metrics"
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
