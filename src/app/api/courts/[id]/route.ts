import { NextResponse } from "next/server";
import * as pickleballStore from "@/lib/pickleball/store";
import { DomainError } from "@/lib/pickleball/store";

function handleApiError(err: unknown, fallbackMessage: string) {
  if (err instanceof DomainError) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: err.statusCode }
    );
  }
  const message = err instanceof Error && err.message ? err.message : fallbackMessage;
  return NextResponse.json({ success: false, error: message }, { status: 500 });
}

function parseCourtId(rawId: string | undefined): string {
  const id = String(rawId ?? "").trim();
  if (!id) {
    throw new DomainError("Court ID is required.", 400);
  }
  return id;
}

export async function PATCH(
  req: Request,
  context: { params: { id: string } }
) {
  try {
    const id = parseCourtId(context?.params?.id);
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { success: false, error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const updateCourtFn = (
      pickleballStore as unknown as {
        updateCourt?: (id: string, input: Record<string, unknown>) => unknown;
      }
    ).updateCourt;

    if (typeof updateCourtFn !== "function") {
      throw new Error("Court store helper updateCourt is not available.");
    }

    const court = updateCourtFn(id, {
      name: body.name,
      surface: body.surface,
      indoor: body.indoor,
      hasLights: body.hasLights,
      hourlyRate: body.hourlyRate !== undefined ? Number(body.hourlyRate) : undefined,
      status: body.status,
      nextAvailableSlot: body.nextAvailableSlot,
    });

    return NextResponse.json({ success: true, court });
  } catch (err) {
    return handleApiError(err, "Failed to update court.");
  }
}

export async function DELETE(
  _req: Request,
  context: { params: { id: string } }
) {
  try {
    const id = parseCourtId(context?.params?.id);

    const deleteCourtFn = (
      pickleballStore as unknown as {
        deleteCourt?: (id: string) => unknown;
      }
    ).deleteCourt;

    if (typeof deleteCourtFn !== "function") {
      throw new Error("Court store helper deleteCourt is not available.");
    }

    const court = deleteCourtFn(id);
    return NextResponse.json({ success: true, court });
  } catch (err) {
    return handleApiError(err, "Failed to delete court.");
  }
}
