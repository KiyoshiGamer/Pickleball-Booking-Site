"use client";

import React, { useCallback, useEffect, useState } from "react";
import { LeaderboardKpiCards } from "@/components/leaderboard/LeaderboardKpiCards";
import { LeaderboardTable } from "@/components/leaderboard/LeaderboardTable";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import type {
  LeaderboardEntry,
  LeaderboardSortField,
  LeaderboardSortOrder,
  LeaderboardSummary,
  SkillDivision,
} from "@/lib/leaderboard/types";

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [summary, setSummary] = useState<LeaderboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [division, setDivision] = useState<SkillDivision | "ALL">("ALL");
  const [sortBy, setSortBy] = useState<LeaderboardSortField>("rank");
  const [sortOrder, setSortOrder] = useState<LeaderboardSortOrder>("asc");

  const loadLeaderboard = useCallback(async () => {
    try {
      setError(null);
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (division !== "ALL") params.set("division", division);
      params.set("sortBy", sortBy);
      params.set("sortOrder", sortOrder);

      const res = await fetch(`/api/leaderboard?${params.toString()}`, {
        cache: "no-store",
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || "Failed to load player leaderboard.");
      }
      setEntries(json.entries ?? []);
      setSummary(json.summary ?? null);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Unable to fetch player leaderboard."
      );
    } finally {
      setLoading(false);
    }
  }, [search, division, sortBy, sortOrder]);

  useEffect(() => {
    loadLeaderboard();
  }, [loadLeaderboard]);

  const handleSortChange = (field: LeaderboardSortField) => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
      return;
    }
    setSortBy(field);
    setSortOrder(field === "rank" ? "asc" : "desc");
  };

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            DinkClub Rankings
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Player Leaderboard
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Live club standings, DUPR ratings, win rates, and season points across all divisions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              loadLeaderboard();
            }}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Refresh
          </button>
          <ThemeToggle />
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
        >
          {error}
        </div>
      )}

      {summary && <LeaderboardKpiCards summary={summary} />}

      <LeaderboardTable
        entries={entries}
        search={search}
        onSearchChange={setSearch}
        division={division}
        onDivisionChange={setDivision}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSortChange={handleSortChange}
        loading={loading}
      />
    </main>
  );
}
