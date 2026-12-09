import type {
  CreateTournamentInput,
  RegisterTournamentInput,
  SkillDivision,
  Tournament,
  TournamentFormat,
  TournamentKPIs,
  TournamentRegistration,
} from "./types";

const VALID_FORMATS: TournamentFormat[] = [
  "Singles",
  "Doubles",
  "Mixed Doubles",
  "Round Robin",
];
const VALID_DIVISIONS: SkillDivision[] = ["Open", "3.0", "3.5", "4.0", "4.5+"];

interface TournamentStoreState {
  tournaments: Tournament[];
  registrations: TournamentRegistration[];
}

function addDaysIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function createInitialTournamentState(): TournamentStoreState {
  const tournaments: Tournament[] = [
    {
      id: "trn-101",
      name: "DinkClub Winter Classic",
      format: "Doubles",
      division: "4.0",
      startDate: addDaysIso(7),
      location: "Championship Courts 1–4",
      entryFee: 45,
      prizePool: "$1,200 + Pro Paddles",
      maxTeams: 16,
      registeredTeams: 12,
      status: "OPEN",
      description: "Double-elimination bracket with guaranteed 3-match minimum.",
    },
    {
      id: "trn-102",
      name: "Twilight Mixed Doubles Cup",
      format: "Mixed Doubles",
      division: "3.5",
      startDate: addDaysIso(12),
      location: "Indoor Arenas A & B",
      entryFee: 35,
      prizePool: "$600 Club Credit",
      maxTeams: 12,
      registeredTeams: 12,
      status: "FULL",
      description: "Friday night round-robin pools into top-4 medal playoff.",
    },
    {
      id: "trn-103",
      name: "Singles Ladder Showdown",
      format: "Singles",
      division: "4.5+",
      startDate: addDaysIso(19),
      location: "Championship Court 1",
      entryFee: 50,
      prizePool: "$1,500 Cash Purse",
      maxTeams: 16,
      registeredTeams: 9,
      status: "OPEN",
      description: "DUPR-rated singles shootout for advanced competitors.",
    },
    {
      id: "trn-104",
      name: "Sunday Social Round Robin",
      format: "Round Robin",
      division: "3.0",
      startDate: addDaysIso(3),
      location: "Sunset Courts 1–3",
      entryFee: 25,
      prizePool: "Medals & Pro Shop Vouchers",
      maxTeams: 10,
      registeredTeams: 6,
      status: "OPEN",
      description: "Friendly rotating-partner format ideal for club regulars.",
    },
  ];

  const registrations: TournamentRegistration[] = [
    {
      id: "reg-201",
      tournamentId: "trn-101",
      tournamentName: "DinkClub Winter Classic",
      playerName: "Alex Rivera",
      partnerName: "Maya Chen",
      email: "alex@dinkclub.io",
      duprRating: 4.15,
      createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    },
    {
      id: "reg-202",
      tournamentId: "trn-103",
      tournamentName: "Singles Ladder Showdown",
      playerName: "Jordan Patel",
      email: "jordan@dinkclub.io",
      duprRating: 4.6,
      createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    },
  ];

  return { tournaments, registrations };
}

const globalForTournaments = globalThis as unknown as {
  __pickleballTournamentsStore?: TournamentStoreState;
};

function getStore(): TournamentStoreState {
  if (!globalForTournaments.__pickleballTournamentsStore) {
    globalForTournaments.__pickleballTournamentsStore = createInitialTournamentState();
  }
  return globalForTournaments.__pickleballTournamentsStore;
}

export function resetTournamentStore(): void {
  globalForTournaments.__pickleballTournamentsStore = createInitialTournamentState();
}

export class TournamentDomainError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

function computeKpis(
  tournaments: Tournament[],
  registrations: TournamentRegistration[]
): TournamentKPIs {
  const openTournaments = tournaments.filter((t) => t.status === "OPEN").length;
  const spotsRemaining = tournaments.reduce(
    (sum, t) => sum + Math.max(0, t.maxTeams - t.registeredTeams),
    0
  );
  return {
    openTournaments,
    totalTournaments: tournaments.length,
    totalRegistrations: registrations.length,
    spotsRemaining,
  };
}

export function listTournaments(filters?: {
  search?: string;
  format?: string;
  status?: string;
}) {
  const store = getStore();
  const kpis = computeKpis(store.tournaments, store.registrations);

  let tournaments = [...store.tournaments];
  if (filters?.search?.trim()) {
    const q = filters.search.trim().toLowerCase();
    tournaments = tournaments.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.location.toLowerCase().includes(q) ||
        t.division.toLowerCase().includes(q)
    );
  }
  if (filters?.format && filters.format !== "ALL") {
    tournaments = tournaments.filter((t) => t.format === filters.format);
  }
  if (filters?.status && filters.status !== "ALL") {
    tournaments = tournaments.filter((t) => t.status === filters.status);
  }

  tournaments.sort((a, b) => a.startDate.localeCompare(b.startDate));

  return {
    tournaments,
    registrations: [...store.registrations].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    ),
    kpis,
  };
}

export function createTournament(input: CreateTournamentInput): Tournament {
  const store = getStore();
  const name = String(input.name || "").trim();
  const location = String(input.location || "").trim();
  const startDate = String(input.startDate || "").trim();
  const prizePool = String(input.prizePool || "").trim() || "Club Trophy";
  const entryFee = Number(input.entryFee);
  const maxTeams = Number(input.maxTeams);
  const description =
    typeof input.description === "string" && input.description.trim()
      ? input.description.trim()
      : undefined;

  if (name.length < 3) {
    throw new TournamentDomainError("Tournament name must be at least 3 characters.", 400);
  }
  if (!VALID_FORMATS.includes(input.format)) {
    throw new TournamentDomainError("Invalid tournament format.", 400);
  }
  if (!VALID_DIVISIONS.includes(input.division)) {
    throw new TournamentDomainError("Invalid skill division.", 400);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) {
    throw new TournamentDomainError("Start date must be in YYYY-MM-DD format.", 400);
  }
  if (location.length < 2) {
    throw new TournamentDomainError("Location is required.", 400);
  }
  if (!Number.isFinite(entryFee) || entryFee < 0) {
    throw new TournamentDomainError("Entry fee must be a non-negative number.", 400);
  }
  if (!Number.isInteger(maxTeams) || maxTeams < 4 || maxTeams > 64) {
    throw new TournamentDomainError("Max teams must be between 4 and 64.", 400);
  }

  const created: Tournament = {
    id: `trn-${Date.now().toString(36)}`,
    name,
    format: input.format,
    division: input.division,
    startDate,
    location,
    entryFee: Math.round(entryFee * 100) / 100,
    prizePool,
    maxTeams,
    registeredTeams: 0,
    status: "OPEN",
    description,
  };

  store.tournaments.unshift(created);
  return created;
}

export function registerForTournament(
  tournamentId: string,
  input: RegisterTournamentInput
): { tournament: Tournament; registration: TournamentRegistration } {
  const store = getStore();
  const tournament = store.tournaments.find((t) => t.id === tournamentId);
  if (!tournament) {
    throw new TournamentDomainError("Tournament not found.", 404);
  }
  if (tournament.status !== "OPEN" || tournament.registeredTeams >= tournament.maxTeams) {
    throw new TournamentDomainError("This tournament is already full or closed.", 409);
  }

  const playerName = String(input.playerName || "").trim();
  const partnerName =
    typeof input.partnerName === "string" && input.partnerName.trim()
      ? input.partnerName.trim()
      : undefined;
  const email = String(input.email || "").trim();
  const duprRating =
    input.duprRating !== undefined && input.duprRating !== null && String(input.duprRating) !== ""
      ? Number(input.duprRating)
      : undefined;

  if (playerName.length < 2) {
    throw new TournamentDomainError("Player name must be at least 2 characters.", 400);
  }
  if (!/^[\w.-]+@[\w.-]+\.[a-zA-Z]{2,}$/.test(email)) {
    throw new TournamentDomainError("Please provide a valid email address.", 400);
  }
  if (
    (tournament.format === "Doubles" || tournament.format === "Mixed Doubles") &&
    !partnerName
  ) {
    throw new TournamentDomainError(
      `Partner name is required for ${tournament.format} tournaments.`,
      400
    );
  }
  if (duprRating !== undefined && (!Number.isFinite(duprRating) || duprRating < 2.0 || duprRating > 8.0)) {
    throw new TournamentDomainError("DUPR rating must be between 2.0 and 8.0.", 400);
  }

  const duplicate = store.registrations.find(
    (r) =>
      r.tournamentId === tournamentId &&
      r.email.toLowerCase() === email.toLowerCase()
  );
  if (duplicate) {
    throw new TournamentDomainError(
      "This email is already registered for this tournament.",
      409
    );
  }

  const registration: TournamentRegistration = {
    id: `reg-${Date.now().toString(36)}`,
    tournamentId: tournament.id,
    tournamentName: tournament.name,
    playerName,
    partnerName,
    email,
    duprRating,
    createdAt: new Date().toISOString(),
  };

  store.registrations.unshift(registration);
  tournament.registeredTeams += 1;
  if (tournament.registeredTeams >= tournament.maxTeams) {
    tournament.status = "FULL";
  }

  return { tournament, registration };
}

export function withdrawRegistration(registrationId: string): void {
  const store = getStore();
  const idx = store.registrations.findIndex((r) => r.id === registrationId);
  if (idx === -1) {
    throw new TournamentDomainError("Registration not found.", 404);
  }

  const [removed] = store.registrations.splice(idx, 1);
  const tournament = store.tournaments.find((t) => t.id === removed.tournamentId);
  if (tournament && tournament.registeredTeams > 0) {
    tournament.registeredTeams -= 1;
    if (tournament.status === "FULL" && tournament.registeredTeams < tournament.maxTeams) {
      tournament.status = "OPEN";
    }
  }
}
