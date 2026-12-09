"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { InventoryItemModal } from "@/components/inventory/InventoryItemModal";
import { InventoryKpiCards } from "@/components/inventory/InventoryKpiCards";
import { InventoryTable } from "@/components/inventory/InventoryTable";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import type {
  CreateInventoryItemInput,
  InventoryItem,
  InventoryKPIs,
} from "@/lib/inventory/types";

export default function InventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [kpis, setKpis] = useState<InventoryKPIs | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);

  const loadInventory = useCallback(async () => {
    try {
      setError(null);
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (categoryFilter !== "ALL") params.set("category", categoryFilter);
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      const qs = params.toString();

      const res = await fetch(`/api/inventory${qs ? `?${qs}` : ""}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to load inventory.");
      }
      setItems(json.items);
      setKpis(json.kpis);
    } catch (err: any) {
      setError(err?.message || "Unable to fetch inventory from PostgreSQL.");
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, statusFilter]);

  useEffect(() => {
    loadInventory();
  }, [loadInventory]);

  const handleSaveItem = async (
    input: CreateInventoryItemInput,
    editingId?: number
  ) => {
    const url = editingId ? `/api/inventory/${editingId}` : "/api/inventory";
    const method = editingId ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Failed to save inventory item.");
    }
    await loadInventory();
  };

  const handleAdjustStock = async (id: number, delta: number) => {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/inventory/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantityDelta: delta }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to adjust stock.");
      }
      await loadInventory();
    } catch (err: any) {
      setError(err?.message || "Could not adjust stock.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: number) => {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/inventory/${id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to delete item.");
      }
      await loadInventory();
    } catch (err: any) {
      setError(err?.message || "Could not delete item.");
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
                DinkClub Inventory Management
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Paddles, balls, nets & pro shop stock (PostgreSQL)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              href="/dashboard"
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Dashboard
            </Link>
            <Link
              href="/tournaments"
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Tournaments
            </Link>
            <button
              type="button"
              onClick={() => {
                setEditingItem(null);
                setModalOpen(true);
              }}
              className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
            >
              + Add Item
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
              onClick={loadInventory}
              className="font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {loading || !kpis ? (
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
            <InventoryKpiCards kpis={kpis} />

            <InventoryTable
              items={items}
              search={search}
              categoryFilter={categoryFilter}
              statusFilter={statusFilter}
              busyId={busyId}
              onSearchChange={setSearch}
              onCategoryFilterChange={setCategoryFilter}
              onStatusFilterChange={setStatusFilter}
              onAdjustStock={handleAdjustStock}
              onEdit={(item) => {
                setEditingItem(item);
                setModalOpen(true);
              }}
              onDelete={handleDelete}
            />

            <InventoryItemModal
              open={modalOpen}
              editingItem={editingItem}
              onClose={() => setModalOpen(false)}
              onSave={handleSaveItem}
            />
          </>
        )}
      </main>
    </div>
  );
}
