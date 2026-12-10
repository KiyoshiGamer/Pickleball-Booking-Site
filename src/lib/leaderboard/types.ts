export type SkillDivision = "Open" | "3.0" | "3.5" | "4.0" | "4.5+";

export type LeaderboardSortField =
  | "rank"
  | "rating"
  | "winRate"
  | "wins"
  | "matchesPlayed"
  | "points";

export type LeaderboardSortOrder = "asc" | "desc";

export interface LeaderboardEntry {
  id: string;
  rank: number;
  playerName: string;
  clubHandle?: string;
  division: SkillDivision;
  rating: number;
  points: number;
  wins: number;
  losses: number;
  matchesPlayed: number;
  winRate: number;
  streak: string;
  trend: "up" | "down" | "same";
}

export interface LeaderboardSummary {
  totalPlayers: number;
  topRating: number;
  topPlayerName: string;
  averageWinRate: number;
  activeDivision: string;
  totalMatchesLogged: number;
}

export interface LeaderboardQueryOptions {
  search?: string;
  division?: SkillDivision | "ALL";
  sortBy?: LeaderboardSortField;
  sortOrder?: LeaderboardSortOrder;
}

export interface LeaderboardResult {
  entries: LeaderboardEntry[];
  summary: LeaderboardSummary;
}
