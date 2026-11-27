import type { ContestEntry, ContestResult, PlayerRole, PlayerScore } from "./contest-model";

/** Owner's private EMB–EMR screenshot fixture; display-only, never API settlement. */
export const EMB_REFERENCE = {
  id: "8e4b2d71-3c5a-4f9e-a2d6-7b1c0e9f4a35",
  ownerName: "User258495",
  ownerCode: "3MY2G",
  spots: 13176,
  prize: "₹7.84 Lakhs",
  winning: 120000,
};

export const EMB_TIERS = ([
  [1, 1, 120000], [2, 2, 45000], [3, 3, 20000], [4, 4, 10000], [5, 5, 6000], [6, 6, 4000], [7, 7, 3000],
  [8, 8, 2500], [9, 9, 2000], [10, 10, 1500], [11, 12, 1000], [13, 15, 800], [16, 20, 600], [21, 28, 400], [29, 38, 300],
  [39, 53, 200], [54, 83, 150], [84, 155, 100], [156, 3630, 60], [3631, 10430, 49],
] as const).map(([from, to, amount]) => ({ from, to, amount }));

// [user, code, team, points, rank, payout, owner] — exactly the rows visible in the screenshots.
const rows: [string, string, string, number, number, number, boolean][] = [
  [EMB_REFERENCE.ownerName, EMB_REFERENCE.ownerCode, "T1", 789, 1, 120000, true],
  ["User233142Pf", "WHFNQ", "T16", 738.5, 2, 45000, false],
  ["MAHENDRA 159", "4RG4Y", "T3", 726.5, 3, 15000, false],
  ["User973336fB", "XE166", "T18", 726.5, 3, 15000, false],
  ["78692KGN", "", "T1", 726, 5, 6000, false],
  ["MAHENDRA 159", "4RG4Y", "T4", 724.5, 6, 4000, false],
  ["User517445", "1O2Y7", "T2", 723, 7, 3000, false],
  ["User413168bA", "RHGGS", "T1", 720, 8, 2500, false],
  ["User4586040j", "61KJV", "T1", 714, 9, 2000, false],
  ["User690646WS", "Y566A", "T1", 708.5, 10, 1500, false],
  ["Maratha", "E0GK1", "T1", 700.5, 14, 800, false],
  ["User910333", "NY8DM", "T11", 699, 15, 800, false],
  ["User910333", "NY8DM", "T13", 698, 16, 600, false],
  ["User470374YM", "J1D6A", "T1", 696, 17, 600, false],
  ["User565878", "RJ5KX", "T3", 696, 17, 600, false],
];

export function embEntries(ownerId: string): ContestEntry[] {
  return rows.map(([user, code, team, , , , owner], i) => ({
    id: `owner-emb-rank-${i}`, user, code, team, ...(owner ? { userId: ownerId } : {}),
    players: [], captain: "", viceCaptain: "",
  }));
}
export function embResults(): ContestResult[] {
  return rows.map(([, , , points, rank, payout], i) => ({ entryId: `owner-emb-rank-${i}`, points, rank, payout }));
}

// Screenshot values are effective points (C 2×, VC 1.5× already applied). Side "a" = EMB (light label).
const firstTeam: [string, PlayerRole, "a" | "b", number, boolean][] = [
  ["M Agarwal", "WK", "b", 20, false],
  ["EC Dsouza", "BAT", "a", 118, true], ["A Chouhan", "BAT", "b", 41, true], ["M Qasim", "BAT", "a", 74, true], ["A Sidque", "BAT", "b", 87, true],
  ["SU Rehman", "AR", "b", 34, false], ["Zuhaib Khan", "AR", "a", 88, true], ["A Tariq", "AR", "a", 63, true],
  ["Zahoor Khan", "BOWL", "a", 122, true], ["I Ahmad", "BOWL", "b", 31, false], ["P Mahale", "BOWL", "b", 111, true],
];
const CAPTAIN = "EC Dsouza";
const VICE = "A Sidque";
/** Private screenshot team only; never supplies API scoring or settlement inputs. */
export function embFirstTeam(contestId: string, entry: ContestEntry, sides: [string, string]) {
  if (contestId !== EMB_REFERENCE.id || entry.id !== "owner-emb-rank-0" || entry.team !== "T1") return null;
  const players = firstTeam.map(([name, role, side], i) => ({ id: `emb-t1-player-${i}`, name, role, side: sides[side === "a" ? 0 : 1] }));
  const scores: PlayerScore[] = firstTeam.map(([name, , , effective]) => ({ name, pts: effective / (name === CAPTAIN ? 2 : name === VICE ? 1.5 : 1) }));
  return {
    entry: { ...entry, players, captain: "emb-t1-player-1", viceCaptain: "emb-t1-player-4" }, scores,
    dreamIds: players.filter((_, i) => firstTeam[i]?.[4]).map(player => player.id),
    codes: ["EMB", "EMR"] as [string, string],
  };
}
