import { NextResponse } from "next/server";
import {
  createInventoryItem,
  InventoryDomainError,
  listInventory,
} from "@/lib/inventory/repository";

function handleApiError(err: unknown, fallbackMessage: string) {
  if (err instanceof InventoryDomainError) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: err.statusCode }
    );
  }
  const message =
    err instanceof Error && err.message.includes("DATABASE_URL")
      ? "Database configuration error. Please check DATABASE_URL."
      : fallbackMessage;
  return NextResponse.json({ success: false, error: message }, { status: 500 });
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") ?? undefined;
    const category = searchParams.get("category") ?? undefined;
    const status = searchParams.get("status") ?? undefined;

    const result = await listInventory({ search, category, status });
    return NextResponse.json({
      success: true,
      items: result.items,
      kpis: result.kpis,
    });
  } catch (err) {
    return handleApiError(err, "Failed to load inventory items.");
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const item = await createInventoryItem({
      sku: body.sku,
      name: body.name,
      category: body.category,
      quantity: Number(body.quantity),
      minStock: Number(body.minStock),
      unitPrice: Number(body.unitPrice),
      location: body.location,
      notes: body.notes,
    });

    return NextResponse.json({ success: true, item }, { status: 201 });
  } catch (err) {
    return handleApiError(err, "Failed to create inventory item.");
  }
}
