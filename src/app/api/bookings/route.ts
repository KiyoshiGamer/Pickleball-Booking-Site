import { NextResponse } from "next/server";
import { createBooking, DomainError, listBookings } from "@/lib/pickleball/store";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") ?? undefined;
    const courtId = searchParams.get("courtId") ?? undefined;

    const bookings = listBookings({ status, courtId });
    return NextResponse.json({ success: true, bookings });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to fetch bookings." },
      { status: 500 }
    );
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

    const booking = createBooking({
      courtId: body.courtId,
      playerName: body.playerName,
      date: body.date,
      timeSlot: body.timeSlot,
      matchType: body.matchType,
      playersCount: Number(body.playersCount),
      notes: body.notes,
    });

    return NextResponse.json({ success: true, booking }, { status: 201 });
  } catch (err: any) {
    if (err instanceof DomainError) {
      return NextResponse.json(
        { success: false, error: err.message },
        { status: err.statusCode }
      );
    }
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to create booking." },
      { status: 500 }
    );
  }
}
