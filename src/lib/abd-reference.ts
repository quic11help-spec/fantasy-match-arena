import type { ContestEntry, ContestResult, PlayerRole, PlayerScore } from "./contest-model";

/** Owner's private ABD–EMB (Emirates D20 Final, 5 Nov) screenshot fixture; display-only, never API settlement. */
export const ABD_REFERENCE = {
  id: "5b7d1e93-2a4c-4f86-9e0b-3c6a8d2f1e74",
  ownerName: "User930167",
  ownerCode: "IB090",
  spots: 36921,
  prize: "₹14.73 Lakhs",
  winning: 49,
};

/** Reference tiers may carry the pre-growth value shown struck through. */
export type GrowthTier = { from: number; to: number; amount: number; wasAmount?: number; wasTo?: number };

export const ABD_TIERS: GrowthTier[] = [
  { from: 1, to: 1, amount: 49 },
  ...([
    [2, 2, 45000], [3, 3, 20000], [4, 4, 10000], [5, 5, 6000], [6, 6, 4000], [7, 7, 3000], [8, 8, 2500], [9, 9, 2000],
    [10, 10, 1500], [11, 12, 1000], [13, 15, 800], [16, 20, 600], [21, 28, 400], [29, 38, 300], [39, 53, 200],
    [54, 83, 150], [84, 155, 100], [156, 3630, 60],
  ] as const).map(([from, to, amount]) => ({ from, to, amount })),
  { from: 3631, to: 21694, amount: 49, wasTo: 10430 },
];

// [user, code, team, points, rank, payout, owner] — exactly the screenshot leaderboard; owner row stays first (id rank-0).
const rows: [string, string, string, number, number, number, boolean][] = [
  [ABD_REFERENCE.ownerName, ABD_REFERENCE.ownerCode, "T1", 1064.5, 1, 49, true],
  ["User747941Xs", "", "T1", 1062, 2, 45000, false],
  ["Dangerous kkr", "R3NV5", "T1", 1050, 3, 20000, false],
  ["User163207", "TFO6V", "T2", 1047.5, 4, 10000, false],
  ["User160451em", "YJD9P", "T8", 1038.5, 5, 6000, false],
  ["User9185 Kishori34", "0FTMJ", "T1", 1025.5, 6, 4000, false],
  ["User430239wK", "KW2RO", "T1", 1021, 7, 3000, false],
  ["User697017", "MMNJ7", "T2", 1019, 8, 2500, false],
  ["User812140", "194IJ", "T5", 1015.5, 9, 2000, false],
  ["User453828ei", "S1UQY", "T1", 1013, 10, 1500, false],
  ["Ashish1", "52WL6", "T5", 1008, 11, 1000, false],
  ["User701854", "MRFN1", "T1", 1003, 12, 1000, false],
  ["User141521", "", "T2", 986.5, 13, 800, false],
  ["User146475", "9NCEW", "T6", 984, 14, 800, false],
  ["User882798Ja", "UEDMU", "T1", 983, 15, 800, false],
];

export function abdEntries(ownerId: string): ContestEntry[] {
  return rows.map(([user, code, team, , , , owner], i) => ({
    id: `owner-abd-rank-${i}`, user, code, team, ...(owner ? { userId: ownerId } : {}),
    players: [], captain: "", viceCaptain: "",
  }));
}
export function abdResults(): ContestResult[] {
  return rows.map(([, , , points, rank, payout], i) => ({ entryId: `owner-abd-rank-${i}`, points, rank, payout }));
}

// Effective screenshot points (C 2×, VC 1.5× applied). "a" = ABD (light labels), "b" = EMB.
const firstTeam: [string, PlayerRole, "a" | "b", number, boolean][] = [
  ["S H Shah", "WK", "a", 80, true],
  ["M Disanayaka", "BAT", "a", 65, true], ["N Faraz", "BAT", "a", 36, false],
  ["N Aziz", "AR", "b", 120, true], ["Z Khan", "AR", "b", 172, true], ["A Tariq", "AR", "b", 148.5, true], ["R Khan", "AR", "a", 69, true],
  ["B Khan", "BOWL", "b", 62, true], ["M Zuhaib Zubair", "BOWL", "a", 63, true], ["A Ali Khilji", "BOWL", "a", 132, true], ["O Rahman", "BOWL", "a", 117, true],
];
const CAPTAIN = "Z Khan";
const VICE = "A Tariq";
/** Private screenshot team only; never supplies API scoring or settlement inputs. */
export function abdFirstTeam(contestId: string, entry: ContestEntry, sides: [string, string]) {
  if (contestId !== ABD_REFERENCE.id || entry.id !== "owner-abd-rank-0") return null;
  // Contest header lists EMB first; the screenshot ground lists ABD first.
  const [emb, abd] = sides;
  const players = firstTeam.map(([name, role, side], i) => ({ id: `abd-t1-player-${i}`, name, role, side: side === "a" ? abd : emb }));
  const scores: PlayerScore[] = firstTeam.map(([name, , , effective]) => ({ name, pts: effective / (name === CAPTAIN ? 2 : name === VICE ? 1.5 : 1) }));
  return {
    entry: { ...entry, players, captain: "abd-t1-player-4", viceCaptain: "abd-t1-player-5" }, scores,
    dreamIds: players.filter((_, i) => firstTeam[i]?.[4]).map(player => player.id),
    codes: ["EMB", "ABD"] as [string, string],
    groundFirst: 1 as const,
  };
}
