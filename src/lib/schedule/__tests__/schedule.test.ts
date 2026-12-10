import { beforeEach, describe, expect, it } from "vitest";
import { GET as getSchedule, POST as postSchedule } from "@/app/api/schedule/route";
import {
  DELETE as deleteSchedule,
  GET as getScheduleById,
  PATCH as patchSchedule,
} from "@/app/api/schedule/[id]/route";
import { resetPickleballStore } from "@/lib/pickleball/store";
import {
  createScheduleSession,
  enrollInScheduleSession,
  getScheduleSummary,
  listScheduleSessions,
  resetScheduleStore,
  unenrollFromScheduleSession,
} from "../store";

describe("Schedule Management store & API", () => {
  beforeEach(() => {
    resetPickleballStore();
    resetScheduleStore();
  });

  it("lists seeded sessions and computes summary metrics", () => {
    const sessions = listScheduleSessions();
    expect(sessions.length).toBeGreaterThanOrEqual(5);

    const summary = getScheduleSummary();
    expect(summary.totalSessions).toBe(sessions.length);
    expect(summary.utilizationPercent).toBeGreaterThan(0);
    expect(summary.utilizationPercent).toBeLessThanOrEqual(100);
  });

  it("creates, enrolls, unenrolls, updates, and deletes a session via API", async () => {
    const createRes = await postSchedule(
      new Request("http://localhost:3000/api/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Friday Night Lights Open Play",
          category: "Open Play",
          courtId: "court-1",
          date: "2026-12-18",
          timeSlot: "19:00 - 20:00",
          coachName: "Coach Samira",
          skillLevel: "Intermediate",
          capacity: 8,
          enrolledCount: 2,
          recurrence: "WEEKLY",
        }),
      })
    );
    expect(createRes.status).toBe(201);
    const createdJson = await createRes.json();
    expect(createdJson.success).toBe(true);
    const id = createdJson.session.id;

    // Enroll +1
    const enrollRes = await patchSchedule(
      new Request(`http://localhost:3000/api/schedule/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "enroll" }),
      }),
      { params: { id } }
    );
    expect(enrollRes.status).toBe(200);
    const enrolledJson = await enrollRes.json();
    expect(enrolledJson.session.enrolledCount).toBe(3);

    // Unenroll -1
    const unenrollRes = await patchSchedule(
      new Request(`http://localhost:3000/api/schedule/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "unenroll" }),
      }),
      { params: { id } }
    );
    expect(unenrollRes.status).toBe(200);
    const unenrolledJson = await unenrollRes.json();
    expect(unenrolledJson.session.enrolledCount).toBe(2);

    // GET by id
    const getRes = await getScheduleById(
      new Request(`http://localhost:3000/api/schedule/${id}`),
      { params: { id } }
    );
    expect(getRes.status).toBe(200);

    // DELETE
    const delRes = await deleteSchedule(
      new Request(`http://localhost:3000/api/schedule/${id}`, {
        method: "DELETE",
      }),
      { params: { id } }
    );
    expect(delRes.status).toBe(200);
  });

  it("prevents double-booking a court at the same date and timeSlot (409)", async () => {
    createScheduleSession({
      title: "Morning Clinic",
      category: "Clinic",
      courtId: "court-2",
      date: "2026-12-20",
      timeSlot: "10:00 - 11:00",
      coachName: "Coach Marcus",
      skillLevel: "Beginner",
      capacity: 6,
    });

    const conflictRes = await postSchedule(
      new Request("http://localhost:3000/api/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Conflicting League",
          category: "League",
          courtId: "court-2",
          date: "2026-12-20",
          timeSlot: "10:00 - 11:00",
          coachName: "Elena Brooks",
          skillLevel: "Advanced",
          capacity: 8,
        }),
      })
    );

    expect(conflictRes.status).toBe(409);
    const conflictJson = await conflictRes.json();
    expect(conflictJson.success).toBe(false);
  });

  it("rejects enrollment beyond capacity and GET /api/schedule filters by category", async () => {
    const session = createScheduleSession({
      title: "1-on-1 Coaching",
      category: "Coaching",
      courtId: "court-3",
      date: "2026-12-21",
      timeSlot: "14:00 - 15:00",
      coachName: "Coach Samira",
      skillLevel: "Pro",
      capacity: 1,
      enrolledCount: 1,
    });

    expect(() => enrollInScheduleSession(session.id)).toThrow(
      /full capacity/i
    );

    const updated = unenrollFromScheduleSession(session.id);
    expect(updated.enrolledCount).toBe(0);

    const listRes = await getSchedule(
      new Request("http://localhost:3000/api/schedule?category=Coaching")
    );
    expect(listRes.status).toBe(200);
    const listJson = await listRes.json();
    expect(listJson.sessions.every((s: any) => s.category === "Coaching")).toBe(
      true
    );
  });
});
