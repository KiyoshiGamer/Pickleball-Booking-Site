import { NextResponse } from "next/server";
import { getDashboardData } from "@/lib/pickleball/store";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") ?? undefined;
    const courtId = searchParams.get("courtId") ?? undefined;

    const data = getDashboardData({ status, courtId });
    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to load dashboard data." },
      { status: 500 }
    );
  }
}
