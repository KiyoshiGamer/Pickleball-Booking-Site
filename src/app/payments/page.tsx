"use client";

import React, { useCallback, useEffect, useState } from "react";
import { PaymentFormModal } from "@/components/payments/PaymentFormModal";
import { PaymentKpiCards } from "@/components/payments/PaymentKpiCards";
import { PaymentsTable } from "@/components/payments/PaymentsTable";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import type {
  CreatePaymentInput,
  Payment,
  PaymentCategory,
  PaymentKPIs,
  PaymentMethod,
  PaymentStatus,
} from "@/lib/payments/types";

const FILTER_STATUSES: PaymentStatus[] = [
  "PAID",
  "PENDING",
  "FAILED",
  "REFUNDED",
];
const FILTER_METHODS: PaymentMethod[] = [
  "Card",
  "Cash",
  "Club Credit",
  "Bank Transfer",
];
const FILTER_CATEGORIES: PaymentCategory[] = [
  "Court Booking",
  "Tournament Entry",
  "Membership",
  "Pro Shop",
  "Lesson",
];

/**
 * [EREN-20] Payment Management Page connected to /api/payments endpoints.
 */
export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [kpis, setKpis] = useState<PaymentKPIs | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [methodFilter, setMethodFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

  const [busyId, setBusyId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);

  const hasActiveFilters =
    search.trim().length > 0 ||
    statusFilter !== "ALL" ||
    methodFilter !== "ALL" ||
    categoryFilter !== "ALL";

  const loadPayments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (methodFilter !== "ALL") params.set("method", methodFilter);
      if (categoryFilter !== "ALL") params.set("category", categoryFilter);
      const qs = params.toString();

      const res = await fetch(`/api/payments${qs ? `?${qs}` : ""}`, {
        cache: "no-store",
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || "Failed to load payments.");
      }
      setPayments(Array.isArray(json.payments) ? json.payments : []);
      setKpis(json.kpis ?? json.summary ?? null);
    } catch (err: unknown) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : "Unable to fetch payment records."
      );
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, methodFilter, categoryFilter]);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  const handleSave = async (input: CreatePaymentInput, editingId?: string) => {
    const url = editingId
      ? `/api/payments/${encodeURIComponent(editingId)}`
      : "/api/payments";
    const method = editingId ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.success) {
      throw new Error(json?.error || "Failed to save payment.");
    }
    await loadPayments();
  };

  const handleStatusChange = async (id: string, status: PaymentStatus) => {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/payments/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || "Failed to update payment status.");
      }
      await loadPayments();
    } catch (err: unknown) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : "Could not update payment status."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/payments/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || "Failed to delete payment.");
      }
      await loadPayments();
    } catch (err: unknown) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : "Could not delete payment."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleResetFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setMethodFilter("ALL");
    setCategoryFilter("ALL");
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              Payment Management
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Track court fees, memberships, tournament entries, and refunds.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={loadPayments}
              disabled={loading}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Refresh
            </button>
            <ThemeToggle />
            <button
              type="button"
              onClick={() => {
                setEditingPayment(null);
                setModalOpen(true);
              }}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
            >
              + Record Payment
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {error && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={loadPayments}
              className="shrink-0 text-xs font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        <PaymentKpiCards kpis={kpis} loading={loading} />

        {/* Filters */}
        <section
          aria-label="Payment filters"
          className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:flex-row lg:items-center"
        >
          <input
            type="search"
            aria-label="Search payments"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by invoice, payer, email, or description..."
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-800"
          />
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="ALL">All Statuses</option>
              {FILTER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.charAt(0) + s.slice(1).toLowerCase()}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by method"
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="ALL">All Methods</option>
              {FILTER_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="ALL">All Categories</option>
              {FILTER_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Clear
              </button>
            )}
          </div>
        </section>

        <PaymentsTable
          payments={payments}
          loading={loading}
          busyId={busyId}
          onEdit={(payment) => {
            setEditingPayment(payment);
            setModalOpen(true);
          }}
          onStatusChange={handleStatusChange}
          onDelete={handleDelete}
        />
      </main>

      <PaymentFormModal
        open={modalOpen}
        editingPayment={editingPayment}
        onClose={() => {
          setModalOpen(false);
          setEditingPayment(null);
        }}
        onSave={handleSave}
      />
    </div>
  );
}
