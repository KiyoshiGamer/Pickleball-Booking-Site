import type {
  LeaderboardEntry,
  LeaderboardQueryOptions,
  LeaderboardResult,
  LeaderboardSortField,
  LeaderboardSortOrder,
  LeaderboardSummary,
  SkillDivision,
} from "./types";

interface SeedPlayer {
  id: string;
  playerName: string;
  clubHandle: string;
  division: SkillDivision;
  rating: number;
  points: number;
  wins: number;
  losses: number;
  streak: string;
  trend: "up" | "down" | "same";
}

export const VALID_DIVISIONS: SkillDivision[] = ["Open", "3.0", "3.5", "4.0", "4.5+"];

export const VALID_SORT_FIELDS: LeaderboardSortField[] = [
  "rank",
  "rating",
  "winRate",
  "wins",
  "matchesPlayed",
  "points",
];

const SEED_PLAYERS: SeedPlayer[] = [
  {
    id: "plr-101",
    playerName: "Elena Vance",
    clubHandle: "@evance",
    division: "4.5+",
    rating: 4.92,
    points: 2480,
    wins: 34,
    losses: 4,
    streak: "W7",
    trend: "up",
  },
  {
    id: "plr-102",
    playerName: "Marcus Thorne",
    clubHandle: "@mthorne",
    division: "4.5+",
    rating: 4.81,
    points: 2340,
    wins: 29,
    losses: 6,
    streak: "W3",
    trend: "same",
  },
  {
    id: "plr-103",
    playerName: "Alex Rivera",
    clubHandle: "@arivera",
    division: "4.0",
    rating: 4.45,
    points: 2110,
    wins: 26,
    losses: 8,
    streak: "W4",
    trend: "up",
  },
  {
    id: "plr-104",
    playerName: "Maya Chen",
    clubHandle: "@mchen",
    division: "4.0",
    rating: 4.38,
    points: 2045,
    wins: 24,
    losses: 9,
    streak: "L1",
    trend: "down",
  },
  {
    id: "plr-105",
    playerName: "Jordan Brooks",
    clubHandle: "@jbrooks",
    division: "Open",
    rating: 4.67,
    points: 2260,
    wins: 27,
    losses: 7,
    streak: "W2",
    trend: "up",
  },
  {
    id: "plr-106",
    playerName: "Priya Patel",
    clubHandle: "@ppatel",
    division: "3.5",
    rating: 3.88,
    points: 1790,
    wins: 21,
    losses: 10,
    streak: "W2",
    trend: "up",
  },
  {
    id: "plr-107",
    playerName: "Liam O'Connor",
    clubHandle: "@loconnor",
    division: "3.5",
    rating: 3.72,
    points: 1680,
    wins: 18,
    losses: 11,
    streak: "L2",
    trend: "down",
  },
  {
    id: "plr-108",
    playerName: "Sofia Alvarez",
    clubHandle: "@salvarez",
    division: "Open",
    rating: 4.54,
    points: 2190,
    wins: 25,
    losses: 8,
    streak: "W1",
    trend: "same",
  },
  {
    id: "plr-109",
    playerName: "Noah Takahashi",
    clubHandle: "@ntakahashi",
    division: "3.0",
    rating: 3.24,
    points: 1420,
    wins: 15,
    losses: 12,
    streak: "W1",
    trend: "up",
  },
  {
    id: "plr-110",
    playerName: "Chloe Bennett",
    clubHandle: "@cbennett",
    division: "3.0",
    rating: 3.12,
    points: 1310,
    wins: 12,
    losses: 13,
    streak: "L1",
    trend: "same",
  },
];

function computeWinRate(wins: number, losses: number): number {
  const total = wins + losses;
  if (total <= 0) return 0;
  return Math.round((wins / total) * 1000) / 10;
}

function buildRankedEntries(players: SeedPlayer[]): LeaderboardEntry[] {
  const base = players.map((p) => {
    const matchesPlayed = p.wins + p.losses;
    return {
      ...p,
      matchesPlayed,
      winRate: computeWinRate(p.wins, p.losses),
      rank: 0,
    };
  });

  base.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.rating !== a.rating) return b.rating - a.rating;
    return a.playerName.localeCompare(b.playerName);
  });

  return base.map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
  }));
}

let cachedEntries: LeaderboardEntry[] = buildRankedEntries(SEED_PLAYERS);

export function resetLeaderboardStore(): void {
  cachedEntries = buildRankedEntries(SEED_PLAYERS);
}

function getDefaultSortOrder(sortBy: LeaderboardSortField): LeaderboardSortOrder {
  return sortBy === "rank" ? "asc" : "desc";
}

function compareEntries(
  a: LeaderboardEntry,
  b: LeaderboardEntry,
  sortBy: LeaderboardSortField,
  sortOrder: LeaderboardSortOrder
): number {
  const factor = sortOrder === "asc" ? 1 : -1;
  const diff = (a[sortBy] - b[sortBy]) * factor;
  if (diff !== 0) return diff;
  return a.rank - b.rank;
}

function buildSummary(
  entries: LeaderboardEntry[],
  divisionFilter?: SkillDivision | "ALL"
): LeaderboardSummary {
  if (entries.length === 0) {
    return {
      totalPlayers: 0,
      topRating: 0,
      topPlayerName: "—",
      averageWinRate: 0,
      activeDivision: divisionFilter && divisionFilter !== "ALL" ? divisionFilter : "All Divisions",
      totalMatchesLogged: 0,
    };
  }

  let topEntry = entries[0];
  let winRateSum = 0;
  let totalMatches = 0;
  const divisionCounts = new Map<SkillDivision, number>();

  for (const entry of entries) {
    if (entry.rating > topEntry.rating) {
      topEntry = entry;
    }
    winRateSum += entry.winRate;
    totalMatches += entry.matchesPlayed;
    divisionCounts.set(entry.division, (divisionCounts.get(entry.division) ?? 0) + 1);
  }

  let activeDivision =
    divisionFilter && divisionFilter !== "ALL" ? divisionFilter : "All Divisions";
  if (!divisionFilter || divisionFilter === "ALL") {
    let maxCount = 0;
    for (const [div, count] of divisionCounts.entries()) {
      if (count > maxCount) {
        maxCount = count;
        activeDivision = div;
      }
    }
  }

  return {
    totalPlayers: entries.length,
    topRating: topEntry.rating,
    topPlayerName: topEntry.playerName,
    averageWinRate: Math.round((winRateSum / entries.length) * 10) / 10,
    activeDivision,
    totalMatchesLogged: totalMatches,
  };
}

export function queryLeaderboard(options: LeaderboardQueryOptions = {}): LeaderboardResult {
  const search = options.search?.trim().toLowerCase() ?? "";
  const division = options.division && options.division !== "ALL" ? options.division : undefined;
  const sortBy: LeaderboardSortField =
    options.sortBy && VALID_SORT_FIELDS.includes(options.sortBy) ? options.sortBy : "rank";
  const sortOrder: LeaderboardSortOrder =
    options.sortOrder === "asc" || options.sortOrder === "desc"
      ? options.sortOrder
      : getDefaultSortOrder(sortBy);

  const filtered = cachedEntries.filter((entry) => {
    if (division && entry.division !== division) return false;
    if (search) {
      const hay = `${entry.playerName} ${entry.clubHandle ?? ""} ${entry.division}`.toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => compareEntries(a, b, sortBy, sortOrder));

  return {
    entries: sorted,
    summary: buildSummary(sorted, options.division),
  };
}
