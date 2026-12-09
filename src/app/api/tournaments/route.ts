import { NextResponse } from "next/server";
import {
  createTournament,
  listTournaments,
  TournamentDomainError,
} from "@/lib/tournaments/store";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") ?? undefined;
    const format = searchParams.get("format") ?? undefined;
    const status = searchParams.get("status") ?? undefined;

    const data = listTournaments({ search, format, status });
    return NextResponse.json({ success: true, ...data });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to load tournaments." },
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

    const tournament = createTournament({
      name: body.name,
      format: body.format,
      division: body.division,
      startDate: body.startDate,
      location: body.location,
      entryFee: Number(body.entryFee),
      prizePool: body.prizePool,
      maxTeams: Number(body.maxTeams),
      description: body.description,
    });

    return NextResponse.json({ success: true, tournament }, { status: 201 });
  } catch (err: any) {
    if (err instanceof TournamentDomainError) {
      return NextResponse.json(
        { success: false, error: err.message },
        { status: err.statusCode }
      );
    }
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to create tournament." },
      { status: 500 }
    );
  }
}
