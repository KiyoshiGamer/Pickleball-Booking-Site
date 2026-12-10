import { NextRequest, NextResponse } from "next/server";
import {
  queryLeaderboard,
  VALID_DIVISIONS,
  VALID_SORT_FIELDS,
} from "@/lib/leaderboard/store";
import type {
  LeaderboardSortField,
  LeaderboardSortOrder,
  SkillDivision,
} from "@/lib/leaderboard/types";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") ?? undefined;
    const divisionParam = searchParams.get("division");
    const sortByParam = searchParams.get("sortBy");
    const sortOrderParam = searchParams.get("sortOrder");

    let division: SkillDivision | "ALL" | undefined;
    if (divisionParam && divisionParam !== "ALL") {
      if (!VALID_DIVISIONS.includes(divisionParam as SkillDivision)) {
        return NextResponse.json(
          { success: false, error: `Invalid division: ${divisionParam}` },
          { status: 400 }
        );
      }
      division = divisionParam as SkillDivision;
    } else if (divisionParam === "ALL") {
      division = "ALL";
    }

    let sortBy: LeaderboardSortField | undefined;
    if (sortByParam) {
      if (!VALID_SORT_FIELDS.includes(sortByParam as LeaderboardSortField)) {
        return NextResponse.json(
          { success: false, error: `Invalid sortBy field: ${sortByParam}` },
          { status: 400 }
        );
      }
      sortBy = sortByParam as LeaderboardSortField;
    }

    let sortOrder: LeaderboardSortOrder | undefined;
    if (sortOrderParam) {
      if (sortOrderParam !== "asc" && sortOrderParam !== "desc") {
        return NextResponse.json(
          { success: false, error: `Invalid sortOrder: ${sortOrderParam}` },
          { status: 400 }
        );
      }
      sortOrder = sortOrderParam;
    }

    const result = queryLeaderboard({ search, division, sortBy, sortOrder });
    return NextResponse.json({
      success: true,
      entries: result.entries,
      summary: result.summary,
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to load player leaderboard.";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
