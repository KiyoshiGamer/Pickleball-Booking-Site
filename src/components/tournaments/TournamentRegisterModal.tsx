"use client";

import React, { useEffect, useState } from "react";
import type { RegisterTournamentInput, Tournament } from "@/lib/tournaments/types";

interface TournamentRegisterModalProps {
  tournament: Tournament | null;
  onClose: () => void;
  onSubmit: (tournamentId: string, input: RegisterTournamentInput) => Promise<void>;
}

export function TournamentRegisterModal({
  tournament,
  onClose,
  onSubmit,
}: TournamentRegisterModalProps) {
  const [playerName, setPlayerName] = useState("");
  const [partnerName, setPartnerName] = useState("");
  const [email, setEmail] = useState("");
  const [duprRating, setDuprRating] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (tournament) {
      setError(null);
      setPlayerName("");
      setPartnerName("");
      setEmail("");
      setDuprRating("");
    }
  }, [tournament]);

  if (!tournament) return null;

  const needsPartner =
    tournament.format === "Doubles" || tournament.format === "Mixed Doubles";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (playerName.trim().length < 2) {
      setError("Player name must be at least 2 characters.");
      return;
    }
    if (needsPartner && !partnerName.trim()) {
      setError(`Partner name is required for ${tournament.format}.`);
      return;
    }
    if (!/^[\w.-]+@[\w.-]+\.[a-zA-Z]{2,}$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(tournament.id, {
        playerName: playerName.trim(),
        partnerName: partnerName.trim() || undefined,
        email: email.trim(),
        duprRating: duprRating.trim() ? Number(duprRating) : undefined,
      });
      onClose();
    } catch (err: any) {
      setError(err?.message || "Could not complete registration.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="register-tournament-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
          <div>
            <h2
              id="register-tournament-title"
              className="text-base font-bold text-slate-900 dark:text-white"
            >
              Register for {tournament.name}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {tournament.format} · DUPR {tournament.division} · ${tournament.entryFee}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-sm text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-300"
            >
              {error}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Player Name
            </label>
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="e.g. Sam Taylor"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          {needsPartner && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Partner Name
              </label>
              <input
                type="text"
                value={partnerName}
                onChange={(e) => setPartnerName(e.target.value)}
                placeholder="e.g. Jordan Lee"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="player@dinkclub.io"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                DUPR Rating (optional)
              </label>
              <input
                type="number"
                step="0.05"
                min="2.0"
                max="8.0"
                value={duprRating}
                onChange={(e) => setDuprRating(e.target.value)}
                placeholder="4.0"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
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
              {submitting ? "Registering..." : "Confirm Entry"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
