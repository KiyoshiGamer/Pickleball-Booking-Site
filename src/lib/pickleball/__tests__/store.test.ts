import { beforeEach, describe, expect, it } from "vitest";
import {
  createBooking,
  DomainError,
  getDashboardData,
  resetPickleballStore,
  updateBookingStatus,
} from "../store";

describe("Pickleball store", () => {
  beforeEach(() => {
    resetPickleballStore();
  });

  it("returns dashboard KPIs, courts, bookings, and activity", () => {
    const data = getDashboardData();
    expect(data.courts.length).toBe(5);
    expect(data.bookings.length).toBe(4);
    expect(data.kpis.totalCourts).toBe(5);
    expect(data.kpis.availableCourts).toBe(3);
    expect(data.kpis.upcomingBookings).toBe(3);
    expect(data.availableTimeSlots.length).toBeGreaterThan(0);
  });

  it("creates a valid booking and prevents double-booking the same court/date/slot", () => {
    const created = createBooking({
      courtId: "court-1",
      playerName: "Sam Taylor",
      date: "2026-12-10",
      timeSlot: "10:00 - 11:00",
      matchType: "Doubles",
      playersCount: 4,
      notes: "Morning doubles",
    });

    expect(created.status).toBe("CONFIRMED");
    expect(created.courtName).toBe("Championship Court 1");

    expect(() =>
      createBooking({
        courtId: "court-1",
        playerName: "Another Player",
        date: "2026-12-10",
        timeSlot: "10:00 - 11:00",
        matchType: "Singles",
        playersCount: 2,
      })
    ).toThrowError(DomainError);
  });

  it("rejects bookings on maintenance courts and invalid inputs", () => {
    expect(() =>
      createBooking({
        courtId: "court-5",
        playerName: "Sam Taylor",
        date: "2026-12-10",
        timeSlot: "10:00 - 11:00",
        matchType: "Singles",
        playersCount: 2,
      })
    ).toThrowError(/maintenance/i);

    expect(() =>
      createBooking({
        courtId: "court-1",
        playerName: "A",
        date: "2026-12-10",
        timeSlot: "10:00 - 11:00",
        matchType: "Singles",
        playersCount: 2,
      })
    ).toThrowError(/at least 2 characters/i);
  });

  it("updates booking status for check_in and cancel", () => {
    const checkedIn = updateBookingStatus("bk-102", "check_in");
    expect(checkedIn.status).toBe("CHECKED_IN");

    const cancelled = updateBookingStatus("bk-103", "cancel");
    expect(cancelled.status).toBe("CANCELLED");

    expect(() => updateBookingStatus("bk-103", "check_in")).toThrowError(DomainError);
  });
});
