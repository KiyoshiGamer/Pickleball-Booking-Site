export type TournamentFormat = "Singles" | "Doubles" | "Mixed Doubles" | "Round Robin";
export type SkillDivision = "Open" | "3.0" | "3.5" | "4.0" | "4.5+";
export type TournamentStatus = "OPEN" | "FULL" | "IN_PROGRESS" | "COMPLETED";

export interface Tournament {
  id: string;
  name: string;
  format: TournamentFormat;
  division: SkillDivision;
  startDate: string; // YYYY-MM-DD
  location: string;
  entryFee: number;
  prizePool: string;
  maxTeams: number;
  registeredTeams: number;
  status: TournamentStatus;
  description?: string;
}

export interface TournamentRegistration {
  id: string;
  tournamentId: string;
  tournamentName: string;
  playerName: string;
  partnerName?: string;
  email: string;
  duprRating?: number;
  createdAt: string;
}

export interface TournamentKPIs {
  openTournaments: number;
  totalTournaments: number;
  totalRegistrations: number;
  spotsRemaining: number;
}

export interface CreateTournamentInput {
  name: string;
  format: TournamentFormat;
  division: SkillDivision;
  startDate: string;
  location: string;
  entryFee: number;
  prizePool: string;
  maxTeams: number;
  description?: string;
}

export interface RegisterTournamentInput {
  playerName: string;
  partnerName?: string;
  email: string;
  duprRating?: number;
}
