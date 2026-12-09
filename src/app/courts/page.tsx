"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CourtFormModal,
  type CourtFormValues,
} from "@/components/courts/CourtFormModal";
import { CourtManagementTable } from "@/components/courts/CourtManagementTable";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import type { Court } from "@/lib/pickleball/types";

function extractCourtsList(payload: any): Court[] {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.courts)) return payload.courts;
  if (Array.isArray(payload?.data?.courts)) return payload.data.courts;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.items)) return payload.items;
  return [];
}

export default function CourtsPage() {
  const [courts, setCourts] = useState<Court[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [surfaceFilter, setSurfaceFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCourt, setEditingCourt] = useState<Court | null>(null);

  const loadCourts = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch("/api/courts", {
        cache: "no-store",
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || json?.success === false) {
        throw new Error(json?.error || "Failed to load courts.");
      }
      setCourts(extractCourtsList(json));
    } catch (err: any) {
      setError(err?.message || "Unable to fetch courts.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCourts();
  }, [loadCourts]);

  const filteredCourts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return courts.filter((court) => {
      if (surfaceFilter !== "ALL" && court.surface !== surfaceFilter) {
        return false;
      }
      if (statusFilter !== "ALL" && court.status !== statusFilter) {
        return false;
      }
      if (query) {
        const haystack = `${court.name} ${court.surface} ${
          court.indoor ? "indoor" : "outdoor"
        } ${court.nextAvailableSlot || ""}`.toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    });
  }, [courts, search, surfaceFilter, statusFilter]);

  const kpiCards = useMemo(() => {
    const total = courts.length;
    const available = courts.filter((c) => c.status === "AVAILABLE").length;
    const occupied = courts.filter((c) => c.status === "OCCUPIED").length;
    const maintenance = courts.filter((c) => c.status === "MAINTENANCE").length;
    const indoorCount = courts.filter((c) => c.indoor).length;
    const avgRate =
      total > 0
        ? Math.round(
            (courts.reduce((sum, c) => sum + Number(c.hourlyRate || 0), 0) / total) *
              100
          ) / 100
        : 0;

    return [
      {
        label: "Total Courts",
        value: String(total),
        subtext: `${indoorCount} indoor · ${total - indoorCount} outdoor`,
        accent: "text-slate-900 dark:text-white",
        dot: "bg-sky-500/20 border-sky-500/40",
      },
      {
        label: "Available Now",
        value: String(available),
        subtext: "Ready for open play & bookings",
        accent: "text-emerald-600 dark:text-emerald-400",
        dot: "bg-emerald-500/20 border-emerald-500/40",
      },
      {
        label: "Occupied",
        value: String(occupied),
        subtext: "Active matches or clinics in progress",
        accent: "text-amber-600 dark:text-amber-400",
        dot: "bg-amber-500/20 border-amber-500/40",
      },
      {
        label: "Maintenance / Avg Rate",
        value: String(maintenance),
        subtext:
          total > 0
            ? `Avg rate $${Number.isInteger(avgRate) ? avgRate : avgRate.toFixed(2)}/hr`
            : "No active pricing configured",
        accent:
          maintenance > 0
            ? "text-slate-700 dark:text-slate-300"
            : "text-emerald-600 dark:text-emerald-400",
        dot:
          maintenance > 0
            ? "bg-slate-400/30 border-slate-500/40"
            : "bg-emerald-500/20 border-emerald-500/40",
      },
    ];
  }, [courts]);

  const handleSaveCourt = async (
    input: CourtFormValues,
    editingId?: string
  ) => {
    const url = editingId
      ? `/api/courts/${encodeURIComponent(editingId)}`
      : "/api/courts";

    let res = await fetch(url, {
      method: editingId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });

    if (editingId && res.status === 405) {
      res = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
    }

    const json = await res.json().catch(() => null);
    if (!res.ok || json?.success === false) {
      throw new Error(
        json?.error ||
          (editingId ? "Failed to update court." : "Failed to create court.")
      );
    }

    await loadCourts();
  };

  const handleDeleteCourt = async (id: string) => {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/courts/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || json?.success === false) {
        throw new Error(json?.error || "Failed to delete court.");
      }
      await loadCourts();
    } catch (err: any) {
      setError(err?.message || "Could not delete court.");
    } finally {
      setBusyId(null);
    }
  };

  const handleOpenAddModal = () => {
    setEditingCourt(null);
    setModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-sm font-bold text-white shadow-sm">
              PB
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                DinkClub Court Management
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Configure pickleball courts, surfaces, hourly rates &amp; status
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <ThemeToggle />
            <Link
              href="/dashboard"
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Dashboard
            </Link>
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
            <button
              type="button"
              onClick={handleOpenAddModal}
              className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
            >
              + Add Court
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
              onClick={loadCourts}
              className="font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="space-y-6" aria-busy="true" aria-label="Loading courts">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                />
              ))}
            </div>
            <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
          </div>
        ) : (
          <>
            <section
              aria-label="Court summary metrics"
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
            >
              {kpiCards.map((card) => (
                <div
                  key={card.label}
                  className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {card.label}
                    </span>
                    <span
                      className={`inline-block h-2.5 w-2.5 rounded-full border ${card.dot}`}
                    />
                  </div>
                  <p
                    className={`mt-3 text-2xl font-bold tracking-tight ${card.accent}`}
                  >
                    {card.value}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {card.subtext}
                  </p>
                </div>
              ))}
            </section>

            <CourtManagementTable
              courts={filteredCourts}
              totalCourtsCount={courts.length}
              search={search}
              surfaceFilter={surfaceFilter}
              statusFilter={statusFilter}
              busyId={busyId}
              onSearchChange={setSearch}
              onSurfaceFilterChange={setSurfaceFilter}
              onStatusFilterChange={setStatusFilter}
              onEdit={(court) => {
                setEditingCourt(court);
                setModalOpen(true);
              }}
              onDelete={handleDeleteCourt}
              onAddCourt={handleOpenAddModal}
            />

            <CourtFormModal
              open={modalOpen}
              editingCourt={editingCourt}
              onClose={() => setModalOpen(false)}
              onSave={handleSaveCourt}
            />
          </>
        )}
      </main>
    </div>
  );
}
