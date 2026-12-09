export const INVENTORY_CATEGORIES = [
  "Paddles",
  "Balls",
  "Nets",
  "Apparel",
  "Accessories",
  "Court Gear",
] as const;

export type InventoryCategory = (typeof INVENTORY_CATEGORIES)[number];
export type StockStatus = "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";

export interface InventoryItem {
  id: number;
  sku: string;
  name: string;
  category: InventoryCategory;
  quantity: number;
  minStock: number;
  unitPrice: number;
  location: string;
  notes?: string;
  status: StockStatus;
  createdAt: string;
  updatedAt: string;
}

export interface InventoryKPIs {
  totalSkus: number;
  totalUnits: number;
  lowStockAlerts: number;
  outOfStockCount: number;
  totalValue: number;
}

export interface InventoryListResult {
  items: InventoryItem[];
  kpis: InventoryKPIs;
}

export interface CreateInventoryItemInput {
  sku: string;
  name: string;
  category: InventoryCategory;
  quantity: number;
  minStock: number;
  unitPrice: number;
  location: string;
  notes?: string;
}

export interface UpdateInventoryItemInput {
  sku?: string;
  name?: string;
  category?: InventoryCategory;
  quantity?: number;
  quantityDelta?: number;
  minStock?: number;
  unitPrice?: number;
  location?: string;
  notes?: string;
}
