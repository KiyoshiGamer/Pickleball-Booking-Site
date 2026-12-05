"use client";

import React, { useState } from "react";
import {
  INVENTORY_CATEGORIES,
  type InventoryItem,
  type StockStatus,
} from "@/lib/inventory/types";

interface InventoryTableProps {
  items: InventoryItem[];
  search: string;
  categoryFilter: string;
  statusFilter: string;
  busyId: number | null;
  onSearchChange: (value: string) => void;
  onCategoryFilterChange: (value: string) => void;
  onStatusFilterChange: (value: string) => void;
  onAdjustStock: (id: number, delta: number) => void;
  onEdit: (item: InventoryItem) => void;
  onDelete: (id: number) => void;
}

const STATUS_BADGE: Record<StockStatus, string> = {
  IN_STOCK: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
  LOW_STOCK: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
  OUT_OF_STOCK: "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300",
};

export function InventoryTable({
  items,
  search,
  categoryFilter,
  statusFilter,
  busyId,
  onSearchChange,
  onCategoryFilterChange,
  onStatusFilterChange,
  onAdjustStock,
  onEdit,
  onDelete,
}: InventoryTableProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Equipment & Pro Shop Stock
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Stored in PostgreSQL with live stock level alerts
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <input
            type="search"
            aria-label="Search inventory"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search name, SKU, or location..."
            className="w-56 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
          />

          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => onCategoryFilterChange(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="ALL">All Categories</option>
            {INVENTORY_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by stock status"
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="ALL">All Stock Statuses</option>
            <option value="IN_STOCK">In Stock</option>
            <option value="LOW_STOCK">Low Stock</option>
            <option value="OUT_OF_STOCK">Out of Stock</option>
          </select>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 py-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
          No inventory items match the current filters.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="pb-2.5 pr-4 font-semibold">Item / SKU</th>
                <th className="pb-2.5 pr-4 font-semibold">Category</th>
                <th className="pb-2.5 pr-4 font-semibold">Location</th>
                <th className="pb-2.5 pr-4 font-semibold">Qty</th>
                <th className="pb-2.5 pr-4 font-semibold">Unit Price</th>
                <th className="pb-2.5 pr-4 font-semibold">Status</th>
                <th className="pb-2.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {items.map((item) => {
                const isBusy = busyId === item.id;
                const isConfirming = confirmDeleteId === item.id;

                return (
                  <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-950/40">
                    <td className="py-3 pr-4">
                      <div className="font-medium text-slate-900 dark:text-slate-100">
                        {item.name}
                      </div>
                      <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {item.sku}
                        {item.notes ? ` · ${item.notes}` : ""}
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-700 dark:text-slate-300">
                      {item.category}
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-600 dark:text-slate-400">
                      {item.location}
                    </td>
                    <td className="py-3 pr-4">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy || item.quantity <= 0}
                          aria-label={`Decrease stock for ${item.name}`}
                          onClick={() => onAdjustStock(item.id, -1)}
                          className="h-6 w-6 rounded border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          -
                        </button>
                        <span className="min-w-[2rem] text-center font-semibold text-slate-900 dark:text-white">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={isBusy}
                          aria-label={`Increase stock for ${item.name}`}
                          onClick={() => onAdjustStock(item.id, 1)}
                          className="h-6 w-6 rounded border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          +
                        </button>
                      </div>
                      <div className="mt-0.5 text-[10px] text-slate-400">
                        Min: {item.minStock}
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-xs font-medium text-slate-700 dark:text-slate-300">
                      ${item.unitPrice.toFixed(2)}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE[item.status]}`}
                      >
                        {item.status.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onEdit(item)}
                          className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          Edit
                        </button>
                        {isConfirming ? (
                          <>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => {
                                setConfirmDeleteId(null);
                                onDelete(item.id);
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
                              No
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setConfirmDeleteId(item.id)}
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
