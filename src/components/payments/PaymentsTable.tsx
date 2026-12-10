"use client";

import React from "react";
import type { Payment, PaymentStatus } from "@/lib/payments/types";

interface PaymentsTableProps {
  payments: Payment[];
  loading: boolean;
  busyId: string | null;
  onEdit: (payment: Payment) => void;
  onStatusChange: (id: string, status: PaymentStatus) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const STATUS_BADGE: Record<PaymentStatus, string> = {
  PAID: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300",
  PENDING:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300",
  FAILED:
    "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300",
  REFUNDED:
    "border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
};

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function PaymentsTable({
  payments,
  loading,
  busyId,
  onEdit,
  onStatusChange,
  onDelete,
}: PaymentsTableProps) {
  if (loading && payments.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        Loading payment records...
      </div>
    );
  }

  if (payments.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
          No payments match your filters
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Try clearing the search query or record a new payment.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
          <thead className="bg-slate-50/80 dark:bg-slate-950/60">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Invoice
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Payer
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Item &amp; Category
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Method
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Amount
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Status
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {payments.map((payment) => {
              const isBusy = busyId === payment.id;
              return (
                <tr
                  key={payment.id}
                  className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                >
                  <td className="whitespace-nowrap px-4 py-3.5 text-sm">
                    <div className="font-mono text-xs font-semibold text-slate-900 dark:text-white">
                      {payment.reference}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {formatDate(payment.createdAt)}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-sm">
                    <div className="font-medium text-slate-900 dark:text-white">
                      {payment.payerName}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {payment.payerEmail || "No email"}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-sm">
                    <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {payment.category}
                    </span>
                    <div className="mt-1 max-w-xs truncate text-xs text-slate-600 dark:text-slate-300">
                      {payment.description}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                    {payment.method}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right text-sm font-semibold text-slate-900 dark:text-white">
                    {formatCurrency(payment.amount)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE[payment.status]}`}
                    >
                      {payment.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right text-xs">
                    <div className="inline-flex items-center gap-1.5">
                      {(payment.status === "PENDING" ||
                        payment.status === "FAILED") && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onStatusChange(payment.id, "PAID")}
                          className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25"
                        >
                          Mark Paid
                        </button>
                      )}
                      {payment.status === "PAID" && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onStatusChange(payment.id, "REFUNDED")}
                          className="rounded-lg border border-slate-200 px-2.5 py-1 font-medium text-slate-600 transition hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          Refund
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onEdit(payment)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onDelete(payment.id)}
                        className="rounded-lg border border-rose-200 px-2.5 py-1 font-medium text-rose-600 transition hover:bg-rose-50 disabled:opacity-50 dark:border-rose-900/50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
