"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import {
  SCHEDULE_CATEGORIES,
  ScheduleSessionModal,
  type ScheduleFormValues,
} from "@/components/schedule/ScheduleSessionModal";
import { ScheduleTable } from "@/components/schedule/ScheduleTable";
import { ScheduleTimelineGrid } from "@/components/schedule/ScheduleTimelineGrid";
import type { Booking, Court } from "@/lib/pickleball/types";
import type {
  ScheduleSession,
  ScheduleStatus,
  ScheduleSummary,
} from "@/lib/schedule/types";

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function SchedulePage() {
  const [sessions, setSessions] = useState<ScheduleSession[]>([]);
  const [courts, setCourts] = useState<Court[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [timeSlots, setTimeSlots] = useState<string[]>([]);
  const [summary, setSummary] = useState<ScheduleSummary | null>(null);

  const [selectedDate, setSelectedDate] = useState<string>(getTodayIso);
  const [viewMode, setViewMode] = useState<"timeline" | "list">("timeline");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [courtFilter, setCourtFilter] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<ScheduleSession | null>(
    null
  );
  const [prefill, setPrefill] = useState<{
    courtId?: string;
    date?: string;
    timeSlot?: string;
  } | null>(null);

  const loadSchedule = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch("/api/schedule", { cache: "no-store" });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || "Failed to load schedule.");
      }
      setSessions(json.sessions ?? []);
      setCourts(json.courts ?? []);
      setBookings(json.bookings ?? []);
      setTimeSlots(json.timeSlots ?? []);
      setSummary(json.summary ?? null);
    } catch (err: any) {
      setError(err?.message || "Unable to fetch schedule data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSchedule();
  }, [loadSchedule]);

  const filteredSessions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sessions.filter((s) => {
      if (viewMode === "timeline" && s.date !== selectedDate) return false;
      if (categoryFilter !== "ALL" && s.category !== categoryFilter) return false;
      if (statusFilter !== "ALL" && s.status !== statusFilter) return false;
      if (courtFilter !== "ALL" && s.courtId !== courtFilter) return false;
      if (q) {
        const hay = `${s.title} ${s.coachName} ${s.courtName} ${s.category} ${s.skillLevel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    sessions,
    viewMode,
    selectedDate,
    categoryFilter,
    statusFilter,
    courtFilter,
    search,
  ]);

  const dayBookingsCount = useMemo(
    () =>
      bookings.filter(
        (b) => b.date === selectedDate && b.status !== "CANCELLED"
      ).length,
    [bookings, selectedDate]
  );

  async function handleSaveSession(
    values: ScheduleFormValues,
    editingId?: string
  ) {
    const url = editingId ? `/api/schedule/${editingId}` : "/api/schedule";
    const method = editingId ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.success) {
      throw new Error(json?.error || "Failed to save schedule session.");
    }
    await loadSchedule();
  }

  async function handleStatusChange(id: string, status: ScheduleStatus) {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/schedule/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || "Failed to update status.");
      }
      await loadSchedule();
    } catch (err: any) {
      setError(err?.message || "Failed to update session status.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleEnroll(id: string, action: "enroll" | "unenroll") {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/schedule/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || "Failed to update enrollment.");
      }
      await loadSchedule();
    } catch (err: any) {
      setError(err?.message || "Failed to update enrollment.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/schedule/${id}`, { method: "DELETE" });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || "Failed to delete session.");
      }
      await loadSchedule();
    } catch (err: any) {
      setError(err?.message || "Failed to delete session.");
    } finally {
      setBusyId(null);
    }
  }

  function openNewModal(slotPrefill?: { courtId?: string; timeSlot?: string }) {
    setEditingSession(null);
    setPrefill(
      slotPrefill
        ? { ...slotPrefill, date: selectedDate }
        : { date: selectedDate }
    );
    setModalOpen(true);
  }

  function openEditModal(session: ScheduleSession) {
    setEditingSession(session);
    setPrefill(null);
    setModalOpen(true);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                Schedule Management
              </span>
            </div>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Club Schedule & Court Calendar
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Coordinate open play, clinics, leagues, coaching, and court bookings without double-booking.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => openNewModal()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-500"
            >
              <span>+ Add Session</span>
            </button>
          </div>
        </header>

        {/* KPI Cards */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Sessions
            </div>
            <div className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-white">
              {summary?.totalSessions ?? sessions.length}
            </div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {summary?.scheduledCount ?? 0} scheduled ·{" "}
              {summary?.inProgressCount ?? 0} live
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Enrollment Utilization
            </div>
            <div className="mt-1.5 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {summary?.utilizationPercent ?? 0}%
            </div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {summary?.totalEnrolled ?? 0} / {summary?.totalCapacity ?? 0} spots filled
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Player Bookings ({selectedDate})
            </div>
            <div className="mt-1.5 text-2xl font-bold text-sky-600 dark:text-sky-400">
              {dayBookingsCount}
            </div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Synced with court reservation store
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Completed Sessions
            </div>
            <div className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-white">
              {summary?.completedCount ?? 0}
            </div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Across {courts.length} club courts
            </div>
          </div>
        </section>

        {/* Controls & Filters */}
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
          <div className="flex flex-wrap items-center gap-2.5">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              aria-label="Select schedule date"
              className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, coach, court..."
              className="w-48 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              <option value="ALL">All Categories</option>
              {SCHEDULE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              value={courtFilter}
              onChange={(e) => setCourtFilter(e.target.value)}
              aria-label="Filter by court"
              className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              <option value="ALL">All Courts</option>
              {courts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              <option value="ALL">All Statuses</option>
              <option value="SCHEDULED">Scheduled</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-950">
            <button
              type="button"
              onClick={() => setViewMode("timeline")}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                viewMode === "timeline"
                  ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              Court Grid
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                viewMode === "list"
                  ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              All Sessions
            </button>
          </div>
        </section>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400">
            Loading club schedule...
          </div>
        ) : viewMode === "timeline" ? (
          <ScheduleTimelineGrid
            date={selectedDate}
            courts={
              courtFilter === "ALL"
                ? courts
                : courts.filter((c) => c.id === courtFilter)
            }
            timeSlots={timeSlots}
            sessions={filteredSessions}
            bookings={bookings}
            onSelectSession={openEditModal}
            onCreateAtSlot={(courtId, timeSlot) =>
              openNewModal({ courtId, timeSlot })
            }
          />
        ) : (
          <ScheduleTable
            sessions={filteredSessions}
            busyId={busyId}
            onEdit={openEditModal}
            onDelete={handleDelete}
            onStatusChange={handleStatusChange}
            onEnroll={handleEnroll}
          />
        )}
      </div>

      <ScheduleSessionModal
        open={modalOpen}
        editingSession={editingSession}
        courts={courts}
        timeSlots={timeSlots}
        defaultDate={selectedDate}
        prefill={prefill}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveSession}
      />
    </div>
  );
}
