"use client";

import React from "react";
import type {
  LeaderboardEntry,
  LeaderboardSortField,
  LeaderboardSortOrder,
  SkillDivision,
} from "@/lib/leaderboard/types";

interface LeaderboardTableProps {
  entries: LeaderboardEntry[];
  search: string;
  onSearchChange: (value: string) => void;
  division: SkillDivision | "ALL";
  onDivisionChange: (value: SkillDivision | "ALL") => void;
  sortBy: LeaderboardSortField;
  sortOrder: LeaderboardSortOrder;
  onSortChange: (field: LeaderboardSortField) => void;
  loading?: boolean;
}

const DIVISIONS: Array<SkillDivision | "ALL"> = ["ALL", "Open", "4.5+", "4.0", "3.5", "3.0"];

function rankBadgeClass(rank: number): string {
  if (rank === 1) {
    return "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/40";
  }
  if (rank === 2) {
    return "bg-slate-200 text-slate-800 border-slate-300 dark:bg-slate-700 dark:text-slate-200 dark:border-slate-600";
  }
  if (rank === 3) {
    return "bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-500/20 dark:text-orange-300 dark:border-orange-500/40";
  }
  return "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700";
}

function trendIndicator(trend: LeaderboardEntry["trend"]) {
  if (trend === "up") {
    return (
      <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400" title="Trending up">
        ▲
      </span>
    );
  }
  if (trend === "down") {
    return (
      <span className="text-xs font-semibold text-rose-500 dark:text-rose-400" title="Trending down">
        ▼
      </span>
    );
  }
  return (
    <span className="text-xs font-semibold text-slate-400 dark:text-slate-500" title="Steady">
      •
    </span>
  );
}

export function LeaderboardTable({
  entries,
  search,
  onSearchChange,
  division,
  onDivisionChange,
  sortBy,
  sortOrder,
  onSortChange,
  loading = false,
}: LeaderboardTableProps) {
  const renderSortHeader = (label: string, field: LeaderboardSortField, alignRight = false) => {
    const isActive = sortBy === field;
    const arrow = isActive ? (sortOrder === "asc" ? "↑" : "↓") : "↕";
    return (
      <th
        scope="col"
        className={`px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 ${
          alignRight ? "text-right" : "text-left"
        }`}
      >
        <button
          type="button"
          onClick={() => onSortChange(field)}
          className={`inline-flex items-center gap-1 rounded px-1 py-0.5 transition-colors hover:text-slate-900 dark:hover:text-white ${
            isActive ? "text-emerald-600 dark:text-emerald-400" : ""
          }`}
        >
          <span>{label}</span>
          <span aria-hidden="true" className="text-[11px]">
            {arrow}
          </span>
        </button>
      </th>
    );
  };

  return (
    <section
      aria-label="Player leaderboard rankings"
      className="rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 border-b border-slate-200/80 p-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <label htmlFor="leaderboard-search" className="sr-only">
            Search players
          </label>
          <input
            id="leaderboard-search"
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search player name or handle..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-900"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="leaderboard-division" className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Division:
          </label>
          <select
            id="leaderboard-division"
            value={division}
            onChange={(e) => onDivisionChange(e.target.value as SkillDivision | "ALL")}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {DIVISIONS.map((div) => (
              <option key={div} value={div}>
                {div === "ALL" ? "All Divisions" : `${div} Division`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200/80 dark:divide-slate-800">
          <thead className="bg-slate-50/70 dark:bg-slate-800/40">
            <tr>
              {renderSortHeader("Rank", "rank")}
              <th
                scope="col"
                className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                Player
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                Division
              </th>
              {renderSortHeader("Matches", "matchesPlayed", true)}
              <th
                scope="col"
                className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                W–L / Streak
              </th>
              {renderSortHeader("Win Rate", "winRate", true)}
              {renderSortHeader("Rating", "rating", true)}
              {renderSortHeader("Points", "points", true)}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {loading ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                  Loading player rankings...
                </td>
              </tr>
            ) : entries.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                  No players match your current search or division filter.
                </td>
              </tr>
            ) : (
              entries.map((entry) => (
                <tr
                  key={entry.id}
                  className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                >
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border text-xs font-bold ${rankBadgeClass(
                          entry.rank
                        )}`}
                      >
                        #{entry.rank}
                      </span>
                      {trendIndicator(entry.trend)}
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5">
                    <div className="flex flex-col">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {entry.playerName}
                      </span>
                      {entry.clubHandle && (
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {entry.clubHandle}
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5">
                    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {entry.division}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5 text-right text-sm font-medium text-slate-700 dark:text-slate-300">
                    {entry.matchesPlayed}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {entry.wins}–{entry.losses}
                      </span>
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${
                          entry.streak.startsWith("W")
                            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                            : "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"
                        }`}
                      >
                        {entry.streak}
                      </span>
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <div className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700 sm:block">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${Math.min(100, Math.max(0, entry.winRate))}%` }}
                        />
                      </div>
                      <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                        {entry.winRate.toFixed(1)}%
                      </span>
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5 text-right">
                    <span className="inline-flex items-center rounded-lg bg-sky-50 px-2 py-0.5 text-xs font-bold text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
                      {entry.rating.toFixed(2)}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5 text-right text-sm font-bold text-slate-900 dark:text-white">
                    {entry.points.toLocaleString()}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
