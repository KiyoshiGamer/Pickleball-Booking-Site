import { NextResponse } from "next/server";
import { DomainError, updateBookingStatus } from "@/lib/pickleball/store";

export async function PATCH(
  req: Request,
  context: { params: { id: string } }
) {
  try {
    const body = await req.json().catch(() => null);
    const action = body?.action;
    if (action !== "check_in" && action !== "cancel" && action !== "complete") {
      return NextResponse.json(
        { success: false, error: "Action must be check_in, cancel, or complete." },
        { status: 400 }
      );
    }

    const booking = updateBookingStatus(context.params.id, action);
    return NextResponse.json({ success: true, booking });
  } catch (err: any) {
    if (err instanceof DomainError) {
      return NextResponse.json(
        { success: false, error: err.message },
        { status: err.statusCode }
      );
    }
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to update booking." },
      { status: 500 }
    );
  }
}
