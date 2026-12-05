import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET as listRoute, POST as createRoute } from "@/app/api/inventory/route";
import {
  DELETE as deleteRoute,
  GET as getByIdRoute,
  PATCH as patchRoute,
} from "@/app/api/inventory/[id]/route";
import * as repo from "@/lib/inventory/repository";

vi.mock("@/lib/inventory/repository", async () => {
  const actual = await vi.importActual<typeof import("@/lib/inventory/repository")>(
    "@/lib/inventory/repository"
  );
  return {
    ...actual,
    listInventory: vi.fn(),
    getInventoryItemById: vi.fn(),
    createInventoryItem: vi.fn(),
    updateInventoryItem: vi.fn(),
    deleteInventoryItem: vi.fn(),
  };
});

const SAMPLE_ITEM = {
  id: 1,
  sku: "PB-PAD-001",
  name: "Pro Carbon Paddle",
  category: "Paddles" as const,
  quantity: 12,
  minStock: 5,
  unitPrice: 159.99,
  location: "Pro Shop",
  status: "IN_STOCK" as const,
  createdAt: "2026-12-05T00:00:00.000Z",
  updatedAt: "2026-12-05T00:00:00.000Z",
};

describe("Inventory API routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("GET /api/inventory forwards filters and returns items + KPIs", async () => {
    vi.mocked(repo.listInventory).mockResolvedValueOnce({
      items: [SAMPLE_ITEM],
      kpis: {
        totalSkus: 1,
        totalUnits: 12,
        lowStockAlerts: 0,
        outOfStockCount: 0,
        totalValue: 1919.88,
      },
    });

    const res = await listRoute(
      new Request("http://localhost:3000/api/inventory?category=Paddles&search=Carbon")
    );
    expect(res.status).toBe(200);
    expect(repo.listInventory).toHaveBeenCalledWith({
      search: "Carbon",
      category: "Paddles",
      status: undefined,
    });
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.items).toHaveLength(1);
  });

  it("POST /api/inventory handles malformed JSON (400), conflicts (409), and creation (201)", async () => {
    const badRes = await createRoute(
      new Request("http://localhost:3000/api/inventory", {
        method: "POST",
        body: "{bad json",
      })
    );
    expect(badRes.status).toBe(400);

    vi.mocked(repo.createInventoryItem).mockRejectedValueOnce(
      new repo.InventoryDomainError("Duplicate SKU", 409)
    );
    const conflictRes = await createRoute(
      new Request("http://localhost:3000/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(SAMPLE_ITEM),
      })
    );
    expect(conflictRes.status).toBe(409);

    vi.mocked(repo.createInventoryItem).mockResolvedValueOnce(SAMPLE_ITEM);
    const okRes = await createRoute(
      new Request("http://localhost:3000/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(SAMPLE_ITEM),
      })
    );
    expect(okRes.status).toBe(201);
  });

  it("GET/PATCH/DELETE /api/inventory/[id] validate IDs and return structured responses", async () => {
    const badId = await getByIdRoute(new Request("http://localhost:3000/api/inventory/abc"), {
      params: { id: "abc" },
    });
    expect(badId.status).toBe(400);

    vi.mocked(repo.updateInventoryItem).mockResolvedValueOnce({
      ...SAMPLE_ITEM,
      quantity: 13,
    });
    const patched = await patchRoute(
      new Request("http://localhost:3000/api/inventory/1", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantityDelta: 1 }),
      }),
      { params: { id: "1" } }
    );
    expect(patched.status).toBe(200);
    expect((await patched.json()).item.quantity).toBe(13);

    vi.mocked(repo.deleteInventoryItem).mockRejectedValueOnce(
      new repo.InventoryDomainError("Not found", 404)
    );
    const missing = await deleteRoute(new Request("http://localhost:3000/api/inventory/99"), {
      params: { id: "99" },
    });
    expect(missing.status).toBe(404);
  });
});
