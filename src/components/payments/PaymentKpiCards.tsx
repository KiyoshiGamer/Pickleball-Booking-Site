"use client";

import React from "react";
import type { PaymentKPIs } from "@/lib/payments/types";

interface PaymentKpiCardsProps {
  kpis: PaymentKPIs | null;
  loading?: boolean;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function PaymentKpiCards({ kpis, loading }: PaymentKpiCardsProps) {
  const cards = [
    {
      label: "Collected Revenue",
      value: kpis ? formatCurrency(kpis.totalRevenue) : "$0.00",
      subtext: kpis ? `${kpis.paidCount} settled transactions` : "Loading...",
      accent: "text-emerald-600 dark:text-emerald-400",
    },
    {
      label: "Pending Balance",
      value: kpis ? formatCurrency(kpis.pendingAmount) : "$0.00",
      subtext: kpis ? `${kpis.pendingCount} awaiting settlement` : "Loading...",
      accent: "text-amber-600 dark:text-amber-400",
    },
    {
      label: "Refunded Total",
      value: kpis ? formatCurrency(kpis.refundedAmount) : "$0.00",
      subtext: "Issued back to players",
      accent: "text-rose-600 dark:text-rose-400",
    },
    {
      label: "Collection Rate",
      value: kpis ? `${kpis.collectionRatePercent}%` : "0%",
      subtext: kpis ? `${kpis.totalCount} total invoices` : "Loading...",
      accent: "text-sky-600 dark:text-sky-400",
    },
  ];

  return (
    <section
      aria-label="Payment KPIs"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition dark:border-slate-800 dark:bg-slate-900"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {card.label}
          </p>
          <p className={`mt-2 text-2xl font-bold tracking-tight ${card.accent}`}>
            {loading && !kpis ? "—" : card.value}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {card.subtext}
          </p>
        </div>
      ))}
    </section>
  );
}
