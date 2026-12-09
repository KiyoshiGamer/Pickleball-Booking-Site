import { beforeEach, describe, expect, it } from "vitest";
import { GET as getDashboard } from "@/app/api/dashboard/route";
import { GET as getBookings, POST as postBooking } from "@/app/api/bookings/route";
import { PATCH as patchBooking } from "@/app/api/bookings/[id]/route";
import { POST as postLogin } from "@/app/api/auth/login/route";
import { resetPickleballStore } from "../store";

describe("Pickleball API routes", () => {
  beforeEach(() => {
    resetPickleballStore();
  });

  it("GET /api/dashboard returns filtered and unfiltered dashboard data", async () => {
    const res = await getDashboard(new Request("http://localhost:3000/api/dashboard"));
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.courts).toHaveLength(5);

    const filteredRes = await getDashboard(
      new Request("http://localhost:3000/api/dashboard?status=CONFIRMED")
    );
    const filteredJson = await filteredRes.json();
    expect(filteredJson.data.bookings.every((b: any) => b.status === "CONFIRMED")).toBe(true);
  });

  it("POST /api/bookings creates a booking and returns 409 on conflict", async () => {
    const payload = {
      courtId: "court-1",
      playerName: "Riley Kim",
      date: "2026-12-12",
      timeSlot: "14:00 - 15:00",
      matchType: "Doubles",
      playersCount: 4,
    };

    const res = await postBooking(
      new Request("http://localhost:3000/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
    );
    expect(res.status).toBe(201);
    const created = await res.json();
    expect(created.booking.playerName).toBe("Riley Kim");

    const conflictRes = await postBooking(
      new Request("http://localhost:3000/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
    );
    expect(conflictRes.status).toBe(409);

    const listRes = await getBookings(new Request("http://localhost:3000/api/bookings"));
    const listJson = await listRes.json();
    expect(listJson.bookings.length).toBe(5);
  });

  it("PATCH /api/bookings/[id] handles check_in, cancel, and 404", async () => {
    const res = await patchBooking(
      new Request("http://localhost:3000/api/bookings/bk-102", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "check_in" }),
      }),
      { params: { id: "bk-102" } }
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.booking.status).toBe("CHECKED_IN");

    const missing = await patchBooking(
      new Request("http://localhost:3000/api/bookings/nonexistent", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel" }),
      }),
      { params: { id: "nonexistent" } }
    );
    expect(missing.status).toBe(404);
  });

  it("POST /api/auth/login validates credentials", async () => {
    const bad = await postLogin(
      new Request("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "", password: "123" }),
      })
    );
    expect(bad.status).toBe(400);

    const ok = await postLogin(
      new Request("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "player@dinkclub.io", password: "secret123" }),
      })
    );
    expect(ok.status).toBe(200);
    const json = await ok.json();
    expect(json.success).toBe(true);
    expect(json.token).toBeTruthy();
  });
});
