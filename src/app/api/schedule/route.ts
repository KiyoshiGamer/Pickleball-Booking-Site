import { NextResponse } from "next/server";
import { DomainError, listBookings, listCourts } from "@/lib/pickleball/store";
import {
  createScheduleSession,
  getScheduleSummary,
  listScheduleSessions,
  SCHEDULE_TIME_SLOTS,
} from "@/lib/schedule/store";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const date = searchParams.get("date") ?? undefined;
    const courtId = searchParams.get("courtId") ?? undefined;
    const category = searchParams.get("category") ?? undefined;
    const status = searchParams.get("status") ?? undefined;
    const search = searchParams.get("search") ?? undefined;

    const sessions = listScheduleSessions({
      date,
      courtId,
      category,
      status,
      search,
    });
    const summary = getScheduleSummary(date && date !== "ALL" ? date : undefined);
    const courts = listCourts();
    const bookings = listBookings(
      courtId && courtId !== "ALL" ? { courtId } : undefined
    );

    return NextResponse.json({
      success: true,
      sessions,
      summary,
      courts,
      bookings,
      timeSlots: SCHEDULE_TIME_SLOTS,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to fetch schedule." },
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

    const session = createScheduleSession({
      title: body.title,
      category: body.category,
      courtId: body.courtId,
      date: body.date,
      timeSlot: body.timeSlot,
      coachName: body.coachName,
      skillLevel: body.skillLevel,
      capacity: Number(body.capacity),
      enrolledCount:
        body.enrolledCount !== undefined ? Number(body.enrolledCount) : undefined,
      recurrence: body.recurrence,
      status: body.status,
      notes: body.notes,
    });

    return NextResponse.json({ success: true, session }, { status: 201 });
  } catch (err: any) {
    if (err instanceof DomainError) {
      return NextResponse.json(
        { success: false, error: err.message },
        { status: err.statusCode }
      );
    }
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to create schedule session." },
      { status: 500 }
    );
  }
}
