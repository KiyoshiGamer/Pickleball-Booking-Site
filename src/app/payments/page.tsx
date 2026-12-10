"use client";

import React, { useCallback, useEffect, useState } from "react";
import { PaymentFormModal } from "@/components/payments/PaymentFormModal";
import { PaymentKpiCards } from "@/components/payments/PaymentKpiCards";
import { PaymentsTable } from "@/components/payments/PaymentsTable";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import type {
  CreatePaymentInput,
  Payment,
  PaymentKPIs,
  PaymentStatus,
} from "@/lib/payments/types";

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

  const loadPayments = useCallback(async () => {
    try {
      setError(null);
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
      setPayments(json.payments ?? []);
      setKpis(json.kpis ?? null);
    } catch (err: any) {
      setError(err?.message || "Unable to fetch payment records.");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, methodFilter, categoryFilter]);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  const handleSave = async (
    input: CreatePaymentInput,
    editingId?: string
  ) => {
    const url = editingId ? `/api/payments/${editingId}` : "/api/payments";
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
      const res = await fetch(`/api/payments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || "Failed to update payment status.");
      }
      await loadPayments();
    } catch (err: any) {
      setError(err?.message || "Could not update payment status.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/payments/${id}`, { method: "DELETE" });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || "Failed to delete payment.");
      }
      await loadPayments();
    } catch (err: any) {
      setError(err?.message || "Could not delete payment.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              Payment Management
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Track court fees, memberships, tournament entries, and refunds.
            </p>
          </div>
          <div className="flex items-center gap-3">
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
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
            {error}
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
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by invoice, payer, email, or description..."
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-800"
          />
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:w-auto">
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="ALL">All Statuses</option>
              <option value="PAID">Paid</option>
              <option value="PENDING">Pending</option>
              <option value="FAILED">Failed</option>
              <option value="REFUNDED">Refunded</option>
            </select>
            <select
              aria-label="Filter by method"
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="ALL">All Methods</option>
              <option value="Card">Card</option>
              <option value="Cash">Cash</option>
              <option value="Club Credit">Club Credit</option>
              <option value="Bank Transfer">Bank Transfer</option>
            </select>
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="ALL">All Categories</option>
              <option value="Court Booking">Court Booking</option>
              <option value="Tournament Entry">Tournament Entry</option>
              <option value="Membership">Membership</option>
              <option value="Pro Shop">Pro Shop</option>
              <option value="Lesson">Lesson</option>
            </select>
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
