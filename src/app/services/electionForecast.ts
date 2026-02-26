import type { Student, ClassNode } from '../types';

// Dynamic counts of voters by voteCategory (including "None" for uncategorised voters).
export type CategoryCounts = Record<string, number>;

// Per-vote-category assumptions used in the simulation.
export interface VoteCategorySettings {
  /** % of eligible voters in this category who will cast a vote (0–100). */
  turnoutPct: number;
  /** % of those votes that will go to FPM (0–100, the rest go to opposition). */
  fpmSharePct: number;
}

export type VoteSettingsMap = Record<string, VoteCategorySettings>;

export interface ForecastInputs {
  students: Student[];
  voteSettings: VoteSettingsMap;
}

export interface ForecastResult {
  totalEligibleVoters: number;
  totalStudents: number;
  seats: number;
  expectedVotersCount: number;
  expectedTurnoutPct: number;
  categoryCounts: CategoryCounts;
  projectedFPMVotes: number;
  projectedFPMPct: number;
  projectedFPMSeats: number;
  projectedOppositionSeats: number;
  majorityThreshold: number;
  seatMargin: number;
  status: 'Safe' | 'Competitive' | 'Risk';
  /** Total votes actually cast (FPM + opposition). */
  totalVotesCast: number;
}

function getCategoryCounts(voters: Student[]): CategoryCounts {
  const c: CategoryCounts = {};
  for (const s of voters) {
    const key = s.voteCategory && s.voteCategory.trim() ? s.voteCategory : 'None';
    c[key] = (c[key] ?? 0) + 1;
  }
  return c;
}

/** Highest-remainder (Hare) method: allocate seats by quotient then assign remainder seats by largest decimal part. */
function allocateSeats(projectedFPMVotes: number, totalVotes: number, seats: number): { fpm: number; opposition: number } {
  if (seats <= 0 || totalVotes <= 0) return { fpm: 0, opposition: seats };
  const quotient = totalVotes / seats;
  const fpmQuotient = projectedFPMVotes / quotient;
  const fpmInteger = Math.floor(fpmQuotient);
  const fpmRemainder = fpmQuotient - fpmInteger;
  const oppositionQuotient = (totalVotes - projectedFPMVotes) / quotient;
  const oppositionInteger = Math.floor(oppositionQuotient);
  const oppositionRemainder = oppositionQuotient - oppositionInteger;
  let fpmSeats = fpmInteger;
  let oppositionSeats = oppositionInteger;
  const remainderSeats = seats - fpmInteger - oppositionInteger;
  if (remainderSeats > 0) {
    if (fpmRemainder >= oppositionRemainder) {
      fpmSeats += remainderSeats;
    } else {
      oppositionSeats += remainderSeats;
    }
  }
  return { fpm: fpmSeats, opposition: oppositionSeats };
}

export function runForecast(inputs: ForecastInputs): ForecastResult {
  const { students, voteSettings } = inputs;
  const voters = students.filter((s) => s.isVoter);
  const totalEligibleVoters = voters.length;
  const totalStudents = students.length;
  const seats = Math.floor(totalEligibleVoters / 100);
  const categoryCounts = getCategoryCounts(voters);
  let expectedVotersCount = 0;
  let projectedFPMVotes = 0;
  let projectedOppositionVotes = 0;

  for (const [category, count] of Object.entries(categoryCounts)) {
    const settings = voteSettings[category];
    // If there is no explicit setting for this category, assume 0 turnout.
    const turnoutPct = settings ? Math.max(0, Math.min(100, settings.turnoutPct)) : 0;
    const fpmSharePct = settings ? Math.max(0, Math.min(100, settings.fpmSharePct)) : 0;
    const turnoutRate = turnoutPct / 100;
    const fpmShareRate = fpmSharePct / 100;

    const votersFromCategory = count * turnoutRate;
    expectedVotersCount += votersFromCategory;
    projectedFPMVotes += votersFromCategory * fpmShareRate;
    projectedOppositionVotes += votersFromCategory * (1 - fpmShareRate);
  }

  const totalVotesCast = projectedFPMVotes + projectedOppositionVotes;
  const expectedTurnoutPct =
    totalEligibleVoters > 0 ? (expectedVotersCount / totalEligibleVoters) * 100 : 0;
  const projectedFPMPct = totalVotesCast > 0 ? (projectedFPMVotes / totalVotesCast) * 100 : 0;
  const { fpm: projectedFPMSeats, opposition: projectedOppositionSeats } = allocateSeats(
    projectedFPMVotes,
    totalVotesCast,
    seats
  );
  const majorityThreshold = Math.floor(seats / 2) + 1;
  const seatMargin = projectedFPMSeats - majorityThreshold;
  let status: 'Safe' | 'Competitive' | 'Risk' = 'Risk';
  if (seatMargin >= 2) status = 'Safe';
  else if (seatMargin >= 0) status = 'Competitive';

  return {
    totalEligibleVoters,
    totalStudents,
    seats,
    expectedVotersCount,
    expectedTurnoutPct,
    categoryCounts,
    projectedFPMVotes,
    projectedFPMPct,
    projectedFPMSeats,
    projectedOppositionSeats,
    majorityThreshold,
    seatMargin,
    status,
    totalVotesCast,
  };
}

export interface ClassForecastRow {
  classId: string;
  className: string;
  section: Student['category'];
  eligibleVoters: number;
  categoryCounts: CategoryCounts;
  projectedFPMContribution: number;
  projectedOppositionContribution: number;
  totalVotesCast: number;
  riskLevel: 'Safe' | 'Competitive' | 'Risk';
}

export function getClassForecasts(
  classes: ClassNode[],
  voteSettings: VoteSettingsMap
): ClassForecastRow[] {
  const rows: ClassForecastRow[] = [];
  for (const cls of classes) {
    const voters = cls.students.filter((s) => s.isVoter);
    const eligibleVoters = voters.length;
    const categoryCounts = getCategoryCounts(voters);
    let projectedFPMContribution = 0;
    let projectedOppositionContribution = 0;

    for (const [category, count] of Object.entries(categoryCounts)) {
      const settings = voteSettings[category];
      const turnoutPct = settings ? Math.max(0, Math.min(100, settings.turnoutPct)) : 0;
      const fpmSharePct = settings ? Math.max(0, Math.min(100, settings.fpmSharePct)) : 0;
      const turnoutRate = turnoutPct / 100;
      const fpmShareRate = fpmSharePct / 100;

      const votersFromCategory = count * turnoutRate;
      projectedFPMContribution += votersFromCategory * fpmShareRate;
      projectedOppositionContribution += votersFromCategory * (1 - fpmShareRate);
    }

    const classVotesCast = projectedFPMContribution + projectedOppositionContribution;
    const fpmShare = classVotesCast > 0 ? projectedFPMContribution / classVotesCast : 0;
    let riskLevel: 'Safe' | 'Competitive' | 'Risk' = 'Competitive';
    if (fpmShare >= 0.55) riskLevel = 'Safe';
    else if (fpmShare < 0.45) riskLevel = 'Risk';

    rows.push({
      classId: cls.id,
      className: cls.name,
      section: cls.category,
      eligibleVoters,
      categoryCounts,
      projectedFPMContribution,
      projectedOppositionContribution,
      totalVotesCast: classVotesCast,
      riskLevel,
    });
  }
  return rows;
}

/** Minimum expected voters (guaranteed + k*B) required for majority at given List B conversion. */
export function minTurnoutForMajority(
  students: Student[],
  listBConversionRate: number,
  seats: number
): number {
  const voters = students.filter((s) => s.isVoter);
  const categoryCounts = getCategoryCounts(voters);
  const G = categoryCounts.FPM + categoryCounts.A + categoryCounts.C + categoryCounts.D;
  const B = categoryCounts.B;
  const confirmedFPMBase = categoryCounts.FPM * 1.0 + categoryCounts.A * 0.9;
  const confirmedOpposition = categoryCounts.C * 0.9 + categoryCounts.D * 1.0;
  if (seats === 0) return G;
  const majority = Math.floor(seats / 2) + 1;
  for (let step = 0; step <= 100; step++) {
    const k = step / 100;
    const projectedFPM = confirmedFPMBase + k * B * listBConversionRate;
    const totalVotesCast = projectedFPM + confirmedOpposition + k * B * (1 - listBConversionRate);
    const { fpm } = allocateSeats(projectedFPM, totalVotesCast, seats);
    if (fpm >= majority) return Math.ceil(G + k * B);
  }
  return G + B;
}

// Helpers specific to the old hard-coded A/B/C/D model have been removed.
// All projections now derive from the dynamic per-category settings
// supplied via the VoteSettingsMap in ForecastInputs.
