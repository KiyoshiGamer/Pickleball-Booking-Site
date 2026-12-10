import { beforeEach, describe, expect, it } from "vitest";
import { queryLeaderboard, resetLeaderboardStore } from "../store";

describe("Leaderboard store", () => {
  beforeEach(() => {
    resetLeaderboardStore();
  });

  it("returns ranked players sorted by rank ascending by default", () => {
    const result = queryLeaderboard();
    expect(result.entries.length).toBe(10);
    expect(result.entries[0].rank).toBe(1);
    expect(result.entries[0].playerName).toBe("Elena Vance");
    expect(result.summary.totalPlayers).toBe(10);
    expect(result.summary.topRating).toBe(4.92);
    expect(result.summary.averageWinRate).toBeGreaterThan(50);
  });

  it("filters by division and search query", () => {
    const divResult = queryLeaderboard({ division: "4.0" });
    expect(divResult.entries.length).toBe(2);
    expect(divResult.entries.every((e) => e.division === "4.0")).toBe(true);
    expect(divResult.summary.activeDivision).toBe("4.0");

    const searchResult = queryLeaderboard({ search: "maya" });
    expect(searchResult.entries).toHaveLength(1);
    expect(searchResult.entries[0].playerName).toBe("Maya Chen");
  });

  it("sorts deterministically by rating and winRate", () => {
    const byWinRateAsc = queryLeaderboard({ sortBy: "winRate", sortOrder: "asc" });
    expect(byWinRateAsc.entries[0].winRate).toBeLessThanOrEqual(
      byWinRateAsc.entries[1].winRate
    );

    const byRatingDesc = queryLeaderboard({ sortBy: "rating", sortOrder: "desc" });
    expect(byRatingDesc.entries[0].rating).toBeGreaterThanOrEqual(
      byRatingDesc.entries[1].rating
    );
  });

  it("returns empty summary when no players match", () => {
    const empty = queryLeaderboard({ search: "nonexistent-player-xyz" });
    expect(empty.entries).toHaveLength(0);
    expect(empty.summary.totalPlayers).toBe(0);
    expect(empty.summary.topPlayerName).toBe("—");
  });
});
