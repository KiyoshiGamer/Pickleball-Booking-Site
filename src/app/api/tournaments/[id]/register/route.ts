import { NextResponse } from "next/server";
import {
  registerForTournament,
  TournamentDomainError,
  withdrawRegistration,
} from "@/lib/tournaments/store";

export async function POST(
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

    const result = registerForTournament(context.params.id, {
      playerName: body.playerName,
      partnerName: body.partnerName,
      email: body.email,
      duprRating: body.duprRating !== undefined ? Number(body.duprRating) : undefined,
    });

    return NextResponse.json({ success: true, ...result }, { status: 201 });
  } catch (err: any) {
    if (err instanceof TournamentDomainError) {
      return NextResponse.json(
        { success: false, error: err.message },
        { status: err.statusCode }
      );
    }
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to register for tournament." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const registrationId = searchParams.get("registrationId") || "";
    if (!registrationId) {
      return NextResponse.json(
        { success: false, error: "registrationId query parameter is required." },
        { status: 400 }
      );
    }

    withdrawRegistration(registrationId);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err instanceof TournamentDomainError) {
      return NextResponse.json(
        { success: false, error: err.message },
        { status: err.statusCode }
      );
    }
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to withdraw registration." },
      { status: 500 }
    );
  }
}
