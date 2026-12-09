"use client";

import React, { useEffect, useState } from "react";
import type { Court, CourtStatus, CourtSurface } from "@/lib/pickleball/types";

export const COURT_SURFACES: CourtSurface[] = [
  "Pro Acrylic",
  "Outdoor Hard",
  "Indoor Cushion",
];

export const COURT_STATUSES: CourtStatus[] = [
  "AVAILABLE",
  "OCCUPIED",
  "MAINTENANCE",
];

export interface CourtFormValues {
  name: string;
  surface: CourtSurface;
  indoor: boolean;
  hasLights: boolean;
  hourlyRate: number;
  status: CourtStatus;
  nextAvailableSlot: string;
}

export interface CourtFormModalProps {
  open: boolean;
  editingCourt: Court | null;
  onClose: () => void;
  onSave: (input: CourtFormValues, editingId?: string) => Promise<void>;
}

export function CourtFormModal({
  open,
  editingCourt,
  onClose,
  onSave,
}: CourtFormModalProps) {
  const [name, setName] = useState("");
  const [surface, setSurface] = useState<CourtSurface>("Pro Acrylic");
  const [indoor, setIndoor] = useState(false);
  const [hasLights, setHasLights] = useState(true);
  const [hourlyRate, setHourlyRate] = useState("36");
  const [status, setStatus] = useState<CourtStatus>("AVAILABLE");
  const [nextAvailableSlot, setNextAvailableSlot] = useState("09:00 - 10:00");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (editingCourt) {
      setName(editingCourt.name);
      setSurface(editingCourt.surface);
      setIndoor(editingCourt.indoor);
      setHasLights(editingCourt.hasLights);
      setHourlyRate(String(editingCourt.hourlyRate));
      setStatus(editingCourt.status);
      setNextAvailableSlot(editingCourt.nextAvailableSlot || "09:00 - 10:00");
    } else {
      setName("");
      setSurface("Pro Acrylic");
      setIndoor(false);
      setHasLights(true);
      setHourlyRate("36");
      setStatus("AVAILABLE");
      setNextAvailableSlot("09:00 - 10:00");
    }
  }, [open, editingCourt]);

  if (!open) return null;

  const handleSurfaceChange = (nextSurface: CourtSurface) => {
    setSurface(nextSurface);
    if (!editingCourt) {
      if (nextSurface === "Indoor Cushion") {
        setIndoor(true);
      } else if (nextSurface === "Outdoor Hard") {
        setIndoor(false);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      setError("Court name must be at least 2 characters.");
      return;
    }

    const parsedRate = Number(hourlyRate);
    if (!Number.isFinite(parsedRate) || parsedRate <= 0) {
      setError("Hourly rate must be greater than 0.");
      return;
    }

    const trimmedSlot =
      nextAvailableSlot.trim() ||
      (status === "MAINTENANCE" ? "Under maintenance" : "09:00 - 10:00");

    setSubmitting(true);
    try {
      await onSave(
        {
          name: trimmedName,
          surface,
          indoor,
          hasLights,
          hourlyRate: parsedRate,
          status,
          nextAvailableSlot: trimmedSlot,
        },
        editingCourt?.id
      );
      onClose();
    } catch (err: any) {
      setError(err?.message || "Failed to save court.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="court-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
          <h2
            id="court-modal-title"
            className="text-lg font-bold text-slate-900 dark:text-white"
          >
            {editingCourt ? "Edit Court" : "Add New Court"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-sm text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-300"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="court-name"
                className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Court Name
              </label>
              <input
                id="court-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Championship Court 1"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="court-surface"
                className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Surface
              </label>
              <select
                id="court-surface"
                value={surface}
                onChange={(e) => handleSurfaceChange(e.target.value as CourtSurface)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {COURT_SURFACES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="court-status"
                className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Status
              </label>
              <select
                id="court-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as CourtStatus)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {COURT_STATUSES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="court-hourly-rate"
                className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Hourly Rate ($)
              </label>
              <input
                id="court-hourly-rate"
                type="number"
                min={1}
                step="0.5"
                value={hourlyRate}
                onChange={(e) => setHourlyRate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="court-next-slot"
                className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Next Available Slot
              </label>
              <input
                id="court-next-slot"
                type="text"
                value={nextAvailableSlot}
                onChange={(e) => setNextAvailableSlot(e.target.value)}
                placeholder="e.g. 16:00 - 17:00"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
            <label
              htmlFor="court-indoor"
              className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-300"
            >
              <input
                id="court-indoor"
                type="checkbox"
                checked={indoor}
                onChange={(e) => setIndoor(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 dark:border-slate-700"
              />
              <span>Indoor Court</span>
            </label>

            <label
              htmlFor="court-lights"
              className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-300"
            >
              <input
                id="court-lights"
                type="checkbox"
                checked={hasLights}
                onChange={(e) => setHasLights(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 dark:border-slate-700"
              />
              <span>LED Court Lighting</span>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {submitting ? "Saving..." : editingCourt ? "Save Changes" : "Add Court"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CourtFormModal;
