"use client";

import React from "react";
import type { InventoryKPIs } from "@/lib/inventory/types";

interface InventoryKpiCardsProps {
  kpis: InventoryKPIs;
}

export function InventoryKpiCards({ kpis }: InventoryKpiCardsProps) {
  const cards = [
    {
      label: "Total SKUs",
      value: String(kpis.totalSkus),
      subtext: "Tracked gear & apparel items",
      accent: "text-emerald-600 dark:text-emerald-400",
      dot: "bg-emerald-500/20 border-emerald-500/40",
    },
    {
      label: "Units in Stock",
      value: String(kpis.totalUnits),
      subtext: "Total available club inventory",
      accent: "text-sky-600 dark:text-sky-400",
      dot: "bg-sky-500/20 border-sky-500/40",
    },
    {
      label: "Low / Out of Stock",
      value: String(kpis.lowStockAlerts),
      subtext: `${kpis.outOfStockCount} completely out of stock`,
      accent:
        kpis.lowStockAlerts > 0
          ? "text-amber-600 dark:text-amber-400"
          : "text-emerald-600 dark:text-emerald-400",
      dot:
        kpis.lowStockAlerts > 0
          ? "bg-amber-500/20 border-amber-500/40"
          : "bg-emerald-500/20 border-emerald-500/40",
    },
    {
      label: "Inventory Value",
      value: `$${kpis.totalValue.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      subtext: "Retail stock valuation",
      accent: "text-lime-600 dark:text-lime-400",
      dot: "bg-lime-500/20 border-lime-500/40",
    },
  ];

  return (
    <section
      aria-label="Inventory key metrics"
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
