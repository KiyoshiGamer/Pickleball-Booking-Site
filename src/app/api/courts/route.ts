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

function parseIndoorParam(value: string | null): boolean | undefined {
  if (value === null || value === "" || value === "ALL") return undefined;
  if (value === "true") return true;
  if (value === "false") return false;
  throw new DomainError("Invalid indoor filter; expected true or false.", 400);
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") ?? undefined;
    const surface = searchParams.get("surface") ?? undefined;
    const status = searchParams.get("status") ?? undefined;
    const indoor = parseIndoorParam(searchParams.get("indoor"));

    const listCourtsFn = (
      pickleballStore as unknown as {
        listCourts?: (filters?: {
          search?: string;
          surface?: string;
          status?: string;
          indoor?: boolean;
        }) => unknown[];
      }
    ).listCourts;

    if (typeof listCourtsFn !== "function") {
      throw new Error("Court store helper listCourts is not available.");
    }

    const courts = listCourtsFn({ search, surface, status, indoor });
    return NextResponse.json({ success: true, courts });
  } catch (err) {
    return handleApiError(err, "Failed to fetch courts.");
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { success: false, error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const createCourtFn = (
      pickleballStore as unknown as {
        createCourt?: (input: Record<string, unknown>) => unknown;
      }
    ).createCourt;

    if (typeof createCourtFn !== "function") {
      throw new Error("Court store helper createCourt is not available.");
    }

    const court = createCourtFn({
      name: body.name,
      surface: body.surface,
      indoor: body.indoor,
      hasLights: body.hasLights,
      hourlyRate: Number(body.hourlyRate),
      status: body.status,
      nextAvailableSlot: body.nextAvailableSlot,
    });

    return NextResponse.json({ success: true, court }, { status: 201 });
  } catch (err) {
    return handleApiError(err, "Failed to create court.");
  }
}
