"use client";

import React, { useState } from "react";
import type { Court, CourtStatus } from "@/lib/pickleball/types";
import { COURT_STATUSES, COURT_SURFACES } from "./CourtFormModal";

export interface CourtManagementTableProps {
  courts: Court[];
  totalCourtsCount?: number;
  search: string;
  surfaceFilter: string;
  statusFilter: string;
  busyId: string | null;
  onSearchChange: (value: string) => void;
  onSurfaceFilterChange: (value: string) => void;
  onStatusFilterChange: (value: string) => void;
  onEdit: (court: Court) => void;
  onDelete: (id: string) => void;
  onAddCourt?: () => void;
}

const STATUS_BADGE: Record<CourtStatus, string> = {
  AVAILABLE:
    "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
  OCCUPIED:
    "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
  MAINTENANCE:
    "bg-slate-200 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700",
};

function formatRate(rate: number): string {
  return Number.isInteger(rate) ? `$${rate}` : `$${rate.toFixed(2)}`;
}

export function CourtManagementTable({
  courts,
  totalCourtsCount,
  search,
  surfaceFilter,
  statusFilter,
  busyId,
  onSearchChange,
  onSurfaceFilterChange,
  onStatusFilterChange,
  onEdit,
  onDelete,
  onAddCourt,
}: CourtManagementTableProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const effectiveTotal = totalCourtsCount ?? courts.length;

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Club Courts Directory
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Manage surfaces, lighting, hourly rates, and live maintenance status
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <input
            type="search"
            aria-label="Search courts"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search court name or surface..."
            className="w-56 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />

          <select
            aria-label="Filter by surface"
            value={surfaceFilter}
            onChange={(e) => onSurfaceFilterChange(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="ALL">All Surfaces</option>
            {COURT_SURFACES.map((surface) => (
              <option key={surface} value={surface}>
                {surface}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by court status"
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="ALL">All Statuses</option>
            {COURT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {courts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 px-4 py-10 text-center dark:border-slate-700">
          {effectiveTotal === 0 ? (
            <div className="space-y-3">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                No courts configured yet.
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Add your first pickleball court to start tracking availability and bookings.
              </p>
              {onAddCourt && (
                <div>
                  <button
                    type="button"
                    onClick={onAddCourt}
                    className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                  >
                    + Add First Court
                  </button>
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No courts match the current filters.
            </p>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="pb-2.5 pr-4 font-semibold">Court</th>
                <th className="pb-2.5 pr-4 font-semibold">Surface</th>
                <th className="pb-2.5 pr-4 font-semibold">Environment</th>
                <th className="pb-2.5 pr-4 font-semibold">Hourly Rate</th>
                <th className="pb-2.5 pr-4 font-semibold">Status</th>
                <th className="pb-2.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {courts.map((court) => {
                const isBusy = busyId === court.id;
                const isConfirming = confirmDeleteId === court.id;

                return (
                  <tr
                    key={court.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-950/40"
                  >
                    <td className="py-3.5 pr-4">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {court.name}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        Next slot: {court.nextAvailableSlot || "Available now"}
                      </div>
                    </td>

                    <td className="py-3.5 pr-4 text-xs text-slate-700 dark:text-slate-300">
                      <span className="rounded-md border border-slate-200/80 bg-slate-50 px-2 py-0.5 font-medium dark:border-slate-800 dark:bg-slate-950">
                        {court.surface}
                      </span>
                    </td>

                    <td className="py-3.5 pr-4">
                      <div className="flex flex-wrap gap-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                        <span className="rounded-md border border-slate-200/80 bg-white px-2 py-0.5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
                          {court.indoor ? "Indoor" : "Outdoor"}
                        </span>
                        <span className="rounded-md border border-slate-200/80 bg-white px-2 py-0.5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
                          {court.hasLights ? "Lit" : "Unlit"}
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 pr-4 text-xs font-semibold text-slate-900 dark:text-white">
                      {formatRate(court.hourlyRate)}/hr
                    </td>

                    <td className="py-3.5 pr-4">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE[court.status]}`}
                      >
                        {court.status}
                      </span>
                    </td>

                    <td className="py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          aria-label={`Edit ${court.name}`}
                          onClick={() => onEdit(court)}
                          className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          Edit
                        </button>

                        {isConfirming ? (
                          <>
                            <button
                              type="button"
                              disabled={isBusy}
                              aria-label={`Confirm delete ${court.name}`}
                              onClick={() => {
                                setConfirmDeleteId(null);
                                onDelete(court.id);
                              }}
                              className="rounded-md bg-rose-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-rose-700 disabled:opacity-50"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-md px-2 py-1 text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            disabled={isBusy}
                            aria-label={`Delete ${court.name}`}
                            onClick={() => setConfirmDeleteId(court.id)}
                            className="rounded-md border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-50 dark:border-rose-900/50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default CourtManagementTable;
