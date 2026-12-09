"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ActivityFeed } from "@/components/dashboard/ActivityFeed";
import { BookingsTable } from "@/components/dashboard/BookingsTable";
import { CourtStatusGrid } from "@/components/dashboard/CourtStatusGrid";
import { KpiCards } from "@/components/dashboard/KpiCards";
import { QuickBookModal } from "@/components/dashboard/QuickBookModal";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import type { CreateBookingInput, DashboardData } from "@/lib/pickleball/types";

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [courtFilter, setCourtFilter] = useState("ALL");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCourtId, setSelectedCourtId] = useState<string | undefined>(undefined);

  const loadDashboard = useCallback(async () => {
    try {
      setError(null);
      const params = new URLSearchParams();
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (courtFilter !== "ALL") params.set("courtId", courtFilter);
      const qs = params.toString();

      const res = await fetch(`/api/dashboard${qs ? `?${qs}` : ""}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to load dashboard.");
      }
      setData(json.data);
    } catch (err: any) {
      setError(err?.message || "Unable to fetch dashboard data.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, courtFilter]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleOpenBookModal = (courtId?: string) => {
    setSelectedCourtId(courtId);
    setModalOpen(true);
  };

  const handleCreateBooking = async (input: CreateBookingInput) => {
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Failed to create reservation.");
    }
    await loadDashboard();
  };

  const handleBookingAction = async (
    bookingId: string,
    action: "check_in" | "cancel" | "complete"
  ) => {
    setBusyId(bookingId);
    setError(null);
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to update booking.");
      }
      await loadDashboard();
    } catch (err: any) {
      setError(err?.message || "Could not update booking.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-sm font-bold text-white shadow-sm">
              PB
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                DinkClub Pickleball Dashboard
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Court availability, reservations & match tracking
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              href="/inventory"
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Inventory
            </Link>
            <Link
              href="/tournaments"
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Tournaments
            </Link>
            <Link
              href="/settings"
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Settings
            </Link>
            <Link
              href="/login"
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Account
            </Link>
            <button
              type="button"
              onClick={() => handleOpenBookModal()}
              className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
            >
              + Book Court
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {error && (
          <div
            role="alert"
            className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-300"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={loadDashboard}
              className="font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {loading || !data ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              />
            ))}
          </div>
        ) : (
          <>
            <KpiCards kpis={data.kpis} />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="space-y-6 lg:col-span-2">
                <CourtStatusGrid
                  courts={data.courts}
                  onBookCourt={(courtId) => handleOpenBookModal(courtId)}
                />
                <BookingsTable
                  bookings={data.bookings}
                  courts={data.courts}
                  statusFilter={statusFilter}
                  courtFilter={courtFilter}
                  busyId={busyId}
                  onStatusFilterChange={setStatusFilter}
                  onCourtFilterChange={setCourtFilter}
                  onAction={handleBookingAction}
                />
              </div>

              <div className="lg:col-span-1">
                <ActivityFeed items={data.activity} />
              </div>
            </div>

            <QuickBookModal
              open={modalOpen}
              courts={data.courts}
              timeSlots={data.availableTimeSlots}
              initialCourtId={selectedCourtId}
              onClose={() => setModalOpen(false)}
              onSubmit={handleCreateBooking}
            />
          </>
        )}
      </main>
    </div>
  );
}
