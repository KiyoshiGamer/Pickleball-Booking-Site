"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { BookingsTable } from "@/components/dashboard/BookingsTable";
import { CourtStatusGrid } from "@/components/dashboard/CourtStatusGrid";
import { QuickBookModal } from "@/components/dashboard/QuickBookModal";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { CreateTournamentModal } from "@/components/tournaments/CreateTournamentModal";
import { TournamentCardGrid } from "@/components/tournaments/TournamentCardGrid";
import { TournamentKpiCards } from "@/components/tournaments/TournamentKpiCards";
import { TournamentRegisterModal } from "@/components/tournaments/TournamentRegisterModal";
import type { CreateBookingInput, DashboardData } from "@/lib/pickleball/types";
import type {
  CreateTournamentInput,
  RegisterTournamentInput,
  Tournament,
  TournamentKPIs,
  TournamentRegistration,
} from "@/lib/tournaments/types";

export default function TournamentsAndBookingPage() {
  const [activeTab, setActiveTab] = useState<"tournaments" | "booking">("tournaments");

  // Tournaments state
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [registrations, setRegistrations] = useState<TournamentRegistration[]>([]);
  const [kpis, setKpis] = useState<TournamentKPIs | null>(null);
  const [search, setSearch] = useState("");
  const [formatFilter, setFormatFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [registerTarget, setRegisterTarget] = useState<Tournament | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  // Court booking state
  const [bookingData, setBookingData] = useState<DashboardData | null>(null);
  const [bookingStatusFilter, setBookingStatusFilter] = useState("ALL");
  const [bookingCourtFilter, setBookingCourtFilter] = useState("ALL");
  const [busyBookingId, setBusyBookingId] = useState<string | null>(null);
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [selectedCourtId, setSelectedCourtId] = useState<string | undefined>(undefined);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setError(null);
      const tParams = new URLSearchParams();
      if (search.trim()) tParams.set("search", search.trim());
      if (formatFilter !== "ALL") tParams.set("format", formatFilter);
      if (statusFilter !== "ALL") tParams.set("status", statusFilter);

      const bParams = new URLSearchParams();
      if (bookingStatusFilter !== "ALL") bParams.set("status", bookingStatusFilter);
      if (bookingCourtFilter !== "ALL") bParams.set("courtId", bookingCourtFilter);

      const [tRes, bRes] = await Promise.all([
        fetch(`/api/tournaments${tParams.toString() ? `?${tParams}` : ""}`, {
          cache: "no-store",
        }),
        fetch(`/api/dashboard${bParams.toString() ? `?${bParams}` : ""}`, {
          cache: "no-store",
        }),
      ]);

      const [tJson, bJson] = await Promise.all([tRes.json(), bRes.json()]);
      if (!tRes.ok || !tJson.success) {
        throw new Error(tJson.error || "Failed to load tournaments.");
      }
      if (!bRes.ok || !bJson.success) {
        throw new Error(bJson.error || "Failed to load court bookings.");
      }

      setTournaments(tJson.tournaments);
      setRegistrations(tJson.registrations);
      setKpis(tJson.kpis);
      setBookingData(bJson.data);
    } catch (err: any) {
      setError(err?.message || "Unable to load tournaments and bookings.");
    } finally {
      setLoading(false);
    }
  }, [search, formatFilter, statusFilter, bookingStatusFilter, bookingCourtFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateTournament = async (input: CreateTournamentInput) => {
    const res = await fetch("/api/tournaments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Failed to create tournament.");
    }
    await loadData();
  };

  const handleRegisterTournament = async (
    tournamentId: string,
    input: RegisterTournamentInput
  ) => {
    const res = await fetch(`/api/tournaments/${tournamentId}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Failed to register.");
    }
    await loadData();
  };

  const handleWithdraw = async (tournamentId: string, registrationId: string) => {
    setError(null);
    try {
      const res = await fetch(
        `/api/tournaments/${tournamentId}/register?registrationId=${encodeURIComponent(registrationId)}`,
        { method: "DELETE" }
      );
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to withdraw registration.");
      }
      await loadData();
    } catch (err: any) {
      setError(err?.message || "Could not withdraw registration.");
    }
  };

  const handleCreateBooking = async (input: CreateBookingInput) => {
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Failed to book court.");
    }
    await loadData();
  };

  const handleBookingAction = async (
    bookingId: string,
    action: "check_in" | "cancel" | "complete"
  ) => {
    setBusyBookingId(bookingId);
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
      await loadData();
    } catch (err: any) {
      setError(err?.message || "Could not update booking.");
    } finally {
      setBusyBookingId(null);
    }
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
                DinkClub Tournaments & Booking
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Enter club brackets or reserve courts in one place
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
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
            <button
              type="button"
              onClick={() =>
                activeTab === "tournaments"
                  ? setCreateOpen(true)
                  : (setSelectedCourtId(undefined), setBookModalOpen(true))
              }
              className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
            >
              {activeTab === "tournaments" ? "+ Host Tournament" : "+ Book Court"}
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
            <button type="button" onClick={loadData} className="font-semibold underline">
              Retry
            </button>
          </div>
        )}

        {/* Section Switcher */}
        <div
          role="tablist"
          aria-label="Tournaments and Booking tabs"
          className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "tournaments"}
            onClick={() => setActiveTab("tournaments")}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
              activeTab === "tournaments"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            Tournaments ({tournaments.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "booking"}
            onClick={() => setActiveTab("booking")}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
              activeTab === "booking"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            Court Bookings ({bookingData?.bookings.length ?? 0})
          </button>
        </div>

        {loading || !kpis || !bookingData ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              />
            ))}
          </div>
        ) : activeTab === "tournaments" ? (
          <>
            <TournamentKpiCards kpis={kpis} />

            <section className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
              <input
                type="search"
                aria-label="Search tournaments"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tournament, location, or division..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs sm:w-72 dark:border-slate-700 dark:bg-slate-950"
              />

              <div className="flex flex-wrap gap-2">
                <select
                  aria-label="Filter by format"
                  value={formatFilter}
                  onChange={(e) => setFormatFilter(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="ALL">All Formats</option>
                  <option value="Doubles">Doubles</option>
                  <option value="Mixed Doubles">Mixed Doubles</option>
                  <option value="Singles">Singles</option>
                  <option value="Round Robin">Round Robin</option>
                </select>

                <select
                  aria-label="Filter by tournament status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="OPEN">Open</option>
                  <option value="FULL">Full</option>
                </select>
              </div>
            </section>

            <TournamentCardGrid
              tournaments={tournaments}
              onRegister={(t) => setRegisterTarget(t)}
            />

            <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Recent Tournament Registrations
              </h2>
              <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
                Active entries across upcoming club brackets
              </p>

              {registrations.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No registrations yet.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {registrations.map((reg) => (
                    <div
                      key={reg.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {reg.playerName}
                          {reg.partnerName ? ` & ${reg.partnerName}` : ""}
                        </span>
                        <span className="ml-2 text-slate-500 dark:text-slate-400">
                          in {reg.tournamentName}
                        </span>
                        {reg.duprRating && (
                          <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium dark:bg-slate-800">
                            DUPR {reg.duprRating}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleWithdraw(reg.tournamentId, reg.id)}
                        className="rounded-md border border-slate-300 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        Withdraw
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        ) : (
          <div className="space-y-6">
            <CourtStatusGrid
              courts={bookingData.courts}
              onBookCourt={(courtId) => {
                setSelectedCourtId(courtId);
                setBookModalOpen(true);
              }}
            />
            <BookingsTable
              bookings={bookingData.bookings}
              courts={bookingData.courts}
              statusFilter={bookingStatusFilter}
              courtFilter={bookingCourtFilter}
              busyId={busyBookingId}
              onStatusFilterChange={setBookingStatusFilter}
              onCourtFilterChange={setBookingCourtFilter}
              onAction={handleBookingAction}
            />
          </div>
        )}

        <TournamentRegisterModal
          tournament={registerTarget}
          onClose={() => setRegisterTarget(null)}
          onSubmit={handleRegisterTournament}
        />

        <CreateTournamentModal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          onCreate={handleCreateTournament}
        />

        {bookingData && (
          <QuickBookModal
            open={bookModalOpen}
            courts={bookingData.courts}
            timeSlots={bookingData.availableTimeSlots}
            initialCourtId={selectedCourtId}
            onClose={() => setBookModalOpen(false)}
            onSubmit={handleCreateBooking}
          />
        )}
      </main>
    </div>
  );
}
