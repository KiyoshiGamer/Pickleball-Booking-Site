import { beforeEach, describe, expect, it } from "vitest";
import { GET as getTournaments, POST as postTournament } from "@/app/api/tournaments/route";
import {
  DELETE as deleteRegistration,
  POST as postRegistration,
} from "@/app/api/tournaments/[id]/register/route";
import { resetTournamentStore } from "../store";

describe("Tournaments store & API routes", () => {
  beforeEach(() => {
    resetTournamentStore();
  });

  it("GET /api/tournaments lists and filters tournaments", async () => {
    const res = await getTournaments(
      new Request("http://localhost:3000/api/tournaments?format=Singles")
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.tournaments).toHaveLength(1);
    expect(json.tournaments[0].format).toBe("Singles");
    expect(json.kpis.totalTournaments).toBe(4);
  });

  it("POST /api/tournaments creates a tournament and validates inputs", async () => {
    const badRes = await postTournament(
      new Request("http://localhost:3000/api/tournaments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "AB" }),
      })
    );
    expect(badRes.status).toBe(400);

    const okRes = await postTournament(
      new Request("http://localhost:3000/api/tournaments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Spring Open Cup",
          format: "Doubles",
          division: "4.0",
          startDate: "2026-12-28",
          location: "Championship Courts",
          entryFee: 40,
          prizePool: "$800",
          maxTeams: 8,
        }),
      })
    );
    expect(okRes.status).toBe(201);
    const created = await okRes.json();
    expect(created.tournament.status).toBe("OPEN");
  });

  it("POST/DELETE /api/tournaments/[id]/register handles partner validation, duplicate 409, full 409, and withdrawal", async () => {
    // Missing partner for Doubles
    const missingPartner = await postRegistration(
      new Request("http://localhost:3000/api/tournaments/trn-101/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playerName: "Casey Morgan", email: "casey@dinkclub.io" }),
      }),
      { params: { id: "trn-101" } }
    );
    expect(missingPartner.status).toBe(400);

    // Full bracket returns 409
    const fullBracket = await postRegistration(
      new Request("http://localhost:3000/api/tournaments/trn-102/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          playerName: "Casey Morgan",
          partnerName: "Taylor Brooks",
          email: "casey@dinkclub.io",
        }),
      }),
      { params: { id: "trn-102" } }
    );
    expect(fullBracket.status).toBe(409);

    // Valid registration
    const ok = await postRegistration(
      new Request("http://localhost:3000/api/tournaments/trn-101/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          playerName: "Casey Morgan",
          partnerName: "Taylor Brooks",
          email: "casey@dinkclub.io",
          duprRating: 4.1,
        }),
      }),
      { params: { id: "trn-101" } }
    );
    expect(ok.status).toBe(201);
    const okJson = await ok.json();
    expect(okJson.tournament.registeredTeams).toBe(13);

    // Duplicate email returns 409
    const dup = await postRegistration(
      new Request("http://localhost:3000/api/tournaments/trn-101/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          playerName: "Casey Morgan",
          partnerName: "Taylor Brooks",
          email: "casey@dinkclub.io",
        }),
      }),
      { params: { id: "trn-101" } }
    );
    expect(dup.status).toBe(409);

    // Withdraw registration
    const del = await deleteRegistration(
      new Request(
        `http://localhost:3000/api/tournaments/trn-101/register?registrationId=${okJson.registration.id}`,
        { method: "DELETE" }
      )
    );
    expect(del.status).toBe(200);
  });
});
