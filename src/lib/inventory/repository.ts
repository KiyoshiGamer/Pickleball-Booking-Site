import { query } from "@/lib/db/postgres";
import {
  INVENTORY_CATEGORIES,
  type CreateInventoryItemInput,
  type InventoryCategory,
  type InventoryItem,
  type InventoryKPIs,
  type InventoryListResult,
  type StockStatus,
  type UpdateInventoryItemInput,
} from "./types";

interface InventoryRow {
  id: number;
  sku: string;
  name: string;
  category: string;
  quantity: number;
  min_stock: number;
  unit_price: string | number;
  location: string;
  notes: string | null;
  created_at: Date | string;
  updated_at: Date | string;
}

export class InventoryDomainError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function deriveStockStatus(quantity: number, minStock: number): StockStatus {
  if (quantity <= 0) return "OUT_OF_STOCK";
  if (quantity <= minStock) return "LOW_STOCK";
  return "IN_STOCK";
}

function mapRowToItem(row: InventoryRow): InventoryItem {
  const quantity = Number(row.quantity);
  const minStock = Number(row.min_stock);
  return {
    id: Number(row.id),
    sku: row.sku,
    name: row.name,
    category: row.category as InventoryCategory,
    quantity,
    minStock,
    unitPrice: Number(row.unit_price),
    location: row.location,
    notes: row.notes ?? undefined,
    status: deriveStockStatus(quantity, minStock),
    createdAt:
      row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
    updatedAt:
      row.updated_at instanceof Date ? row.updated_at.toISOString() : String(row.updated_at),
  };
}

let schemaInitialized = false;

export function resetSchemaInitializationFlag(): void {
  schemaInitialized = false;
}

export async function ensureInventorySchema(): Promise<void> {
  if (schemaInitialized) return;

  await query(`
    CREATE TABLE IF NOT EXISTS inventory_items (
      id SERIAL PRIMARY KEY,
      sku VARCHAR(64) NOT NULL UNIQUE,
      name VARCHAR(160) NOT NULL,
      category VARCHAR(64) NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
      min_stock INTEGER NOT NULL DEFAULT 5 CHECK (min_stock >= 0),
      unit_price NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (unit_price >= 0),
      location VARCHAR(120) NOT NULL DEFAULT 'Main Pro Shop',
      notes TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await query(
    `CREATE INDEX IF NOT EXISTS idx_inventory_items_category ON inventory_items (category);`
  );
  await query(
    `CREATE INDEX IF NOT EXISTS idx_inventory_items_sku ON inventory_items (sku);`
  );

  const countResult = await query<{ count: string }>(
    `SELECT COUNT(*)::text AS count FROM inventory_items;`
  );
  const count = Number(countResult.rows[0]?.count ?? 0);

  if (count === 0) {
    await query(
      `INSERT INTO inventory_items (sku, name, category, quantity, min_stock, unit_price, location, notes)
       VALUES
         ('PB-PAD-001', 'Pro Carbon 16mm Paddle', 'Paddles', 14, 5, 169.99, 'Pro Shop Wall A', 'Raw T700 carbon face'),
         ('PB-BAL-040', 'Outdoor Pro 40-Hole Balls (6-Pack)', 'Balls', 4, 8, 18.50, 'Front Desk Bin 2', 'USAPA approved optic yellow'),
         ('PB-NET-002', 'Tournament Portable Net System', 'Nets', 3, 2, 249.00, 'Court Storage Bay', 'Includes wheeled carry bag'),
         ('PB-ACC-012', 'Tacky Perforated Overgrip (3-Pack)', 'Accessories', 0, 10, 9.95, 'Counter Display', 'Reorder urgently'),
         ('PB-APP-007', 'DinkClub Moisture-Wicking Polo', 'Apparel', 22, 6, 44.00, 'Apparel Rack 1', 'Sizes S-XL')
       ON CONFLICT (sku) DO NOTHING;`
    );
  }

  schemaInitialized = true;
}

function validateCategory(category: unknown): InventoryCategory {
  if (
    typeof category !== "string" ||
    !(INVENTORY_CATEGORIES as readonly string[]).includes(category)
  ) {
    throw new InventoryDomainError(
      `Category must be one of: ${INVENTORY_CATEGORIES.join(", ")}.`,
      400
    );
  }
  return category as InventoryCategory;
}

function validateNonNegativeInt(value: unknown, field: string): number {
  const num = Number(value);
  if (!Number.isInteger(num) || num < 0) {
    throw new InventoryDomainError(`${field} must be a non-negative integer.`, 400);
  }
  return num;
}

function validateNonNegativePrice(value: unknown): number {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) {
    throw new InventoryDomainError("Unit price must be a non-negative number.", 400);
  }
  return Math.round(num * 100) / 100;
}

function computeKpis(items: InventoryItem[]): InventoryKPIs {
  let totalUnits = 0;
  let lowStockAlerts = 0;
  let outOfStockCount = 0;
  let totalValue = 0;

  for (const item of items) {
    totalUnits += item.quantity;
    totalValue += item.quantity * item.unitPrice;
    if (item.status === "LOW_STOCK") lowStockAlerts += 1;
    if (item.status === "OUT_OF_STOCK") {
      lowStockAlerts += 1;
      outOfStockCount += 1;
    }
  }

  return {
    totalSkus: items.length,
    totalUnits,
    lowStockAlerts,
    outOfStockCount,
    totalValue: Math.round(totalValue * 100) / 100,
  };
}

export async function listInventory(filters?: {
  search?: string;
  category?: string;
  status?: string;
}): Promise<InventoryListResult> {
  await ensureInventorySchema();

  const allResult = await query<InventoryRow>(
    `SELECT * FROM inventory_items ORDER BY updated_at DESC, id DESC;`
  );
  const allItems = allResult.rows.map(mapRowToItem);
  const kpis = computeKpis(allItems);

  const conditions: string[] = [];
  const params: unknown[] = [];

  if (filters?.search?.trim()) {
    params.push(`%${filters.search.trim()}%`);
    const idx = params.length;
    conditions.push(`(name ILIKE $${idx} OR sku ILIKE $${idx} OR location ILIKE $${idx})`);
  }

  if (filters?.category && filters.category !== "ALL") {
    params.push(filters.category);
    conditions.push(`category = $${params.length}`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const filteredResult =
    conditions.length > 0
      ? await query<InventoryRow>(
          `SELECT * FROM inventory_items ${whereClause} ORDER BY updated_at DESC, id DESC;`,
          params
        )
      : allResult;

  let items = filteredResult.rows.map(mapRowToItem);
  if (filters?.status && filters.status !== "ALL") {
    items = items.filter((item) => item.status === filters.status);
  }

  return { items, kpis };
}

export async function getInventoryItemById(id: number): Promise<InventoryItem> {
  await ensureInventorySchema();
  if (!Number.isInteger(id) || id <= 0) {
    throw new InventoryDomainError("Invalid inventory item ID.", 400);
  }
  const result = await query<InventoryRow>(
    `SELECT * FROM inventory_items WHERE id = $1;`,
    [id]
  );
  if (result.rows.length === 0) {
    throw new InventoryDomainError("Inventory item not found.", 404);
  }
  return mapRowToItem(result.rows[0]);
}

export async function createInventoryItem(
  input: CreateInventoryItemInput
): Promise<InventoryItem> {
  await ensureInventorySchema();

  const sku = String(input.sku || "").trim().toUpperCase();
  const name = String(input.name || "").trim();
  const location = String(input.location || "Main Pro Shop").trim();
  const notes = typeof input.notes === "string" && input.notes.trim() ? input.notes.trim() : null;

  if (!sku || sku.length < 2) {
    throw new InventoryDomainError("SKU must be at least 2 characters.", 400);
  }
  if (!name || name.length < 2) {
    throw new InventoryDomainError("Item name must be at least 2 characters.", 400);
  }
  const category = validateCategory(input.category);
  const quantity = validateNonNegativeInt(input.quantity, "Quantity");
  const minStock = validateNonNegativeInt(input.minStock, "Minimum stock");
  const unitPrice = validateNonNegativePrice(input.unitPrice);

  try {
    const result = await query<InventoryRow>(
      `INSERT INTO inventory_items (sku, name, category, quantity, min_stock, unit_price, location, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *;`,
      [sku, name, category, quantity, minStock, unitPrice, location, notes]
    );
    return mapRowToItem(result.rows[0]);
  } catch (err: any) {
    if (err?.code === "23505") {
      throw new InventoryDomainError(`An item with SKU "${sku}" already exists.`, 409);
    }
    throw err;
  }
}

export async function updateInventoryItem(
  id: number,
  input: UpdateInventoryItemInput
): Promise<InventoryItem> {
  const existing = await getInventoryItemById(id);

  const nextSku =
    input.sku !== undefined ? String(input.sku).trim().toUpperCase() : existing.sku;
  const nextName =
    input.name !== undefined ? String(input.name).trim() : existing.name;
  const nextCategory =
    input.category !== undefined ? validateCategory(input.category) : existing.category;
  const nextMinStock =
    input.minStock !== undefined
      ? validateNonNegativeInt(input.minStock, "Minimum stock")
      : existing.minStock;
  const nextUnitPrice =
    input.unitPrice !== undefined ? validateNonNegativePrice(input.unitPrice) : existing.unitPrice;
  const nextLocation =
    input.location !== undefined ? String(input.location).trim() : existing.location;
  const nextNotes =
    input.notes !== undefined ? (input.notes.trim() ? input.notes.trim() : null) : existing.notes ?? null;

  if (!nextSku || nextSku.length < 2) {
    throw new InventoryDomainError("SKU must be at least 2 characters.", 400);
  }
  if (!nextName || nextName.length < 2) {
    throw new InventoryDomainError("Item name must be at least 2 characters.", 400);
  }

  let nextQuantity = existing.quantity;
  if (input.quantityDelta !== undefined) {
    const delta = Number(input.quantityDelta);
    if (!Number.isInteger(delta)) {
      throw new InventoryDomainError("Quantity adjustment must be an integer.", 400);
    }
    nextQuantity = existing.quantity + delta;
  } else if (input.quantity !== undefined) {
    nextQuantity = validateNonNegativeInt(input.quantity, "Quantity");
  }

  if (nextQuantity < 0) {
    throw new InventoryDomainError("Stock quantity cannot be negative.", 400);
  }

  try {
    const result = await query<InventoryRow>(
      `UPDATE inventory_items
       SET sku = $1,
           name = $2,
           category = $3,
           quantity = $4,
           min_stock = $5,
           unit_price = $6,
           location = $7,
           notes = $8,
           updated_at = NOW()
       WHERE id = $9
       RETURNING *;`,
      [
        nextSku,
        nextName,
        nextCategory,
        nextQuantity,
        nextMinStock,
        nextUnitPrice,
        nextLocation || "Main Pro Shop",
        nextNotes,
        id,
      ]
    );
    return mapRowToItem(result.rows[0]);
  } catch (err: any) {
    if (err?.code === "23505") {
      throw new InventoryDomainError(`An item with SKU "${nextSku}" already exists.`, 409);
    }
    throw err;
  }
}

export async function deleteInventoryItem(id: number): Promise<void> {
  await ensureInventorySchema();
  if (!Number.isInteger(id) || id <= 0) {
    throw new InventoryDomainError("Invalid inventory item ID.", 400);
  }
  const result = await query<{ id: number }>(
    `DELETE FROM inventory_items WHERE id = $1 RETURNING id;`,
    [id]
  );
  if (result.rows.length === 0) {
    throw new InventoryDomainError("Inventory item not found.", 404);
  }
}
