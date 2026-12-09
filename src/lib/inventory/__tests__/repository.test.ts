import { beforeEach, describe, expect, it, vi } from "vitest";
import { query } from "@/lib/db/postgres";
import {
  createInventoryItem,
  deleteInventoryItem,
  InventoryDomainError,
  listInventory,
  resetSchemaInitializationFlag,
  updateInventoryItem,
} from "../repository";

vi.mock("@/lib/db/postgres", () => ({
  query: vi.fn(),
}));

const mockedQuery = vi.mocked(query);

const SAMPLE_ROW = {
  id: 1,
  sku: "PB-PAD-001",
  name: "Pro Carbon 16mm Paddle",
  category: "Paddles",
  quantity: 10,
  min_stock: 5,
  unit_price: "150.00",
  location: "Pro Shop Wall A",
  notes: null,
  created_at: new Date("2026-12-05T00:00:00Z"),
  updated_at: new Date("2026-12-05T00:00:00Z"),
};

function mockSchemaBootstrap() {
  mockedQuery
    .mockResolvedValueOnce({ rows: [] } as any) // CREATE TABLE
    .mockResolvedValueOnce({ rows: [] } as any) // INDEX 1
    .mockResolvedValueOnce({ rows: [] } as any) // INDEX 2
    .mockResolvedValueOnce({ rows: [{ count: "1" }] } as any); // COUNT
}

describe("Inventory repository", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetSchemaInitializationFlag();
  });

  it("lists inventory items and computes KPIs", async () => {
    mockSchemaBootstrap();
    mockedQuery.mockResolvedValueOnce({
      rows: [
        SAMPLE_ROW,
        { ...SAMPLE_ROW, id: 2, sku: "PB-BAL-001", quantity: 3, min_stock: 5, unit_price: "20.00" },
        { ...SAMPLE_ROW, id: 3, sku: "PB-ACC-001", quantity: 0, min_stock: 4, unit_price: "10.00" },
      ],
    } as any);

    const res = await listInventory();
    expect(res.items).toHaveLength(3);
    expect(res.kpis.totalSkus).toBe(3);
    expect(res.kpis.totalUnits).toBe(13);
    expect(res.kpis.lowStockAlerts).toBe(2);
    expect(res.kpis.outOfStockCount).toBe(1);
    expect(res.kpis.totalValue).toBe(1560);
  });

  it("validates inputs and maps duplicate SKU (23505) to 409", async () => {
    mockSchemaBootstrap();

    await expect(
      createInventoryItem({
        sku: "X",
        name: "Paddle",
        category: "Paddles",
        quantity: 5,
        minStock: 2,
        unitPrice: 100,
        location: "Shop",
      })
    ).rejects.toMatchObject({ statusCode: 400 });

    mockedQuery.mockRejectedValueOnce({ code: "23505" });
    await expect(
      createInventoryItem({
        sku: "PB-PAD-001",
        name: "Pro Carbon Paddle",
        category: "Paddles",
        quantity: 5,
        minStock: 2,
        unitPrice: 100,
        location: "Shop",
      })
    ).rejects.toMatchObject({ statusCode: 409 });
  });

  it("adjusts stock via quantityDelta and prevents negative stock", async () => {
    mockSchemaBootstrap();
    mockedQuery.mockResolvedValueOnce({ rows: [SAMPLE_ROW] } as any); // getInventoryItemById
    mockedQuery.mockResolvedValueOnce({
      rows: [{ ...SAMPLE_ROW, quantity: 9 }],
    } as any); // UPDATE

    const updated = await updateInventoryItem(1, { quantityDelta: -1 });
    expect(updated.quantity).toBe(9);

    mockedQuery.mockResolvedValueOnce({
      rows: [{ ...SAMPLE_ROW, quantity: 0 }],
    } as any);

    await expect(updateInventoryItem(1, { quantityDelta: -1 })).rejects.toThrowError(
      InventoryDomainError
    );
  });

  it("throws 404 when deleting a missing item", async () => {
    mockSchemaBootstrap();
    mockedQuery.mockResolvedValueOnce({ rows: [] } as any);

    await expect(deleteInventoryItem(999)).rejects.toMatchObject({ statusCode: 404 });
  });
});
