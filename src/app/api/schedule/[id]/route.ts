import { NextResponse } from "next/server";
import { DomainError } from "@/lib/pickleball/store";
import {
  deleteScheduleSession,
  enrollInScheduleSession,
  getScheduleSessionById,
  unenrollFromScheduleSession,
  updateScheduleSession,
} from "@/lib/schedule/store";

export async function GET(
  _req: Request,
  context: { params: { id: string } }
) {
  const session = getScheduleSessionById(context.params.id);
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Schedule session not found." },
      { status: 404 }
    );
  }
  return NextResponse.json({ success: true, session });
}

export async function PATCH(
  req: Request,
  context: { params: { id: string } }
) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    if (body.action === "enroll") {
      const session = enrollInScheduleSession(context.params.id);
      return NextResponse.json({ success: true, session });
    }

    if (body.action === "unenroll") {
      const session = unenrollFromScheduleSession(context.params.id);
      return NextResponse.json({ success: true, session });
    }

    const session = updateScheduleSession(context.params.id, {
      title: body.title,
      category: body.category,
      courtId: body.courtId,
      date: body.date,
      timeSlot: body.timeSlot,
      coachName: body.coachName,
      skillLevel: body.skillLevel,
      capacity: body.capacity !== undefined ? Number(body.capacity) : undefined,
      enrolledCount:
        body.enrolledCount !== undefined ? Number(body.enrolledCount) : undefined,
      recurrence: body.recurrence,
      status: body.status,
      notes: body.notes,
    });

    return NextResponse.json({ success: true, session });
  } catch (err: any) {
    if (err instanceof DomainError) {
      return NextResponse.json(
        { success: false, error: err.message },
        { status: err.statusCode }
      );
    }
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to update schedule session." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: { id: string } }
) {
  try {
    const result = deleteScheduleSession(context.params.id);
    return NextResponse.json({ success: true, ...result });
  } catch (err: any) {
    if (err instanceof DomainError) {
      return NextResponse.json(
        { success: false, error: err.message },
        { status: err.statusCode }
      );
    }
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to delete schedule session." },
      { status: 500 }
    );
  }
}
