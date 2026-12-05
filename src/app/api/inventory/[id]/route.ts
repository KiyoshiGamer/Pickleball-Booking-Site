import { NextResponse } from "next/server";
import {
  deleteInventoryItem,
  getInventoryItemById,
  InventoryDomainError,
  updateInventoryItem,
} from "@/lib/inventory/repository";

function parseId(rawId: string): number {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new InventoryDomainError("Invalid inventory item ID.", 400);
  }
  return id;
}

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

export async function GET(
  _req: Request,
  context: { params: { id: string } }
) {
  try {
    const id = parseId(context.params.id);
    const item = await getInventoryItemById(id);
    return NextResponse.json({ success: true, item });
  } catch (err) {
    return handleApiError(err, "Failed to fetch inventory item.");
  }
}

export async function PATCH(
  req: Request,
  context: { params: { id: string } }
) {
  try {
    const id = parseId(context.params.id);
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const item = await updateInventoryItem(id, {
      sku: body.sku,
      name: body.name,
      category: body.category,
      quantity: body.quantity !== undefined ? Number(body.quantity) : undefined,
      quantityDelta:
        body.quantityDelta !== undefined ? Number(body.quantityDelta) : undefined,
      minStock: body.minStock !== undefined ? Number(body.minStock) : undefined,
      unitPrice: body.unitPrice !== undefined ? Number(body.unitPrice) : undefined,
      location: body.location,
      notes: body.notes,
    });

    return NextResponse.json({ success: true, item });
  } catch (err) {
    return handleApiError(err, "Failed to update inventory item.");
  }
}

export async function DELETE(
  _req: Request,
  context: { params: { id: string } }
) {
  try {
    const id = parseId(context.params.id);
    await deleteInventoryItem(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err, "Failed to delete inventory item.");
  }
}
