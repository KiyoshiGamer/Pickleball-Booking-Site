"use client";

import React from "react";
import type { DashboardKPIs } from "@/lib/pickleball/types";

interface KpiCardsProps {
  kpis: DashboardKPIs;
}

export function KpiCards({ kpis }: KpiCardsProps) {
  const cards = [
    {
      label: "Upcoming Bookings",
      value: String(kpis.upcomingBookings),
      subtext: "Confirmed & active today",
      accent: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-500/10 border-emerald-500/20",
    },
    {
      label: "Courts Available",
      value: `${kpis.availableCourts} / ${kpis.totalCourts}`,
      subtext: "Ready for immediate play",
      accent: "text-lime-600 dark:text-lime-400",
      bg: "bg-lime-500/10 border-lime-500/20",
    },
    {
      label: "Weekly Court Time",
      value: `${kpis.hoursPlayedThisWeek.toFixed(1)} hrs`,
      subtext: "Logged across club sessions",
      accent: "text-sky-600 dark:text-sky-400",
      bg: "bg-sky-500/10 border-sky-500/20",
    },
    {
      label: "Club Rating & Win Rate",
      value: `${kpis.clubRating.toFixed(2)} DUPR`,
      subtext: `${kpis.winRatePercent}% match win rate`,
      accent: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-500/10 border-amber-500/20",
    },
  ];

  return (
    <section aria-label="Dashboard key metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {card.label}
            </span>
            <span className={`inline-block h-2.5 w-2.5 rounded-full border ${card.bg}`} />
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
