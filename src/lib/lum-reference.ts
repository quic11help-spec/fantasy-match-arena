import type { ContestEntry, ContestResult, PlayerScore, PlayerRole } from "./contest-model";
import sheikh from "@/assets/lum-players/a-sheikh-full.png.asset.json";
import gharti from "@/assets/lum-players/a-gharti-full.png.asset.json";
import dickwella from "@/assets/lum-players/n-dickwella-full.png.asset.json";
import paudel from "@/assets/lum-players/r-paudel-full.png.asset.json";
import gautam from "@/assets/lum-players/a-gautam-full.png.asset.json";
import short from "@/assets/lum-players/d-short-full.png.asset.json";
import karunaratne from "@/assets/lum-players/c-karunaratne-full.png.asset.json";
import malla from "@/assets/lum-players/s-malla-full.png.asset.json";
import bhandari from "@/assets/lum-players/t-bhandari-full.png.asset.json";
import mahato from "@/assets/lum-players/k-mahato-full.png.asset.json";
import trumpelmann from "@/assets/lum-players/r-trumpelmann-full.png.asset.json";

// Screenshot values are effective points, already including C/VC multipliers.
const firstTeam: [string, PlayerRole, "a" | "b", number, boolean, string?][] = [
  ["A Sheikh", "WK", "a", 25, true, sheikh.url], ["A Gharti", "WK", "b", 4, false, gharti.url],
  ["N Dickwella", "BAT", "a", 61, true, dickwella.url], ["R Paudel", "BAT", "a", 181.5, true, paudel.url], ["A Gautam", "BAT", "a", 81, true, gautam.url],
  ["D Short", "AR", "a", 35, true, short.url], ["C Karunaratne", "AR", "b", 50, true, karunaratne.url],
  ["S Malla", "BOWL", "a", 57, true, malla.url], ["T Bhandari", "BOWL", "a", 82, true, bhandari.url], ["K Mahato", "BOWL", "a", 18, false, mahato.url],
  ["R Trumpelmann", "BOWL", "a", 290, true, trumpelmann.url],
];
/** Private screenshot team only; never supplies API scoring or settlement inputs. */
export function lumFirstTeam(contestId: string, entry: ContestEntry, sides: [string, string]) {
  if (contestId !== LUM_REFERENCE.id || entry.id !== "owner-lum-rank-0" || entry.team !== "T14") return null;
  const players = firstTeam.map(([name, role, side, , , image], i) => ({ id: `lum-t14-player-${i}`, name, role, side: sides[side === "a" ? 0 : 1], ...(image ? { image } : {}) }));
  const scores: PlayerScore[] = firstTeam.map(([name, , , effective]) => ({ name, pts: effective / (name === "R Trumpelmann" ? 2 : name === "R Paudel" ? 1.5 : 1) }));
  return {
    entry: { ...entry, players, captain: "lum-t14-player-10", viceCaptain: "lum-t14-player-3" }, scores,
    dreamIds: players.filter((_, i) => firstTeam[i]?.[4]).map(player => player.id),
    codes: ["LBL", "PKA"] as [string, string],
  };
}

/** Owner's private LBL–PKA screenshot fixture; display-only, never API settlement. */
export const LUM_REFERENCE = {
  id: "5b1f3c2e-8a4d-4e61-9c7a-2f0d6b3e1a14",
  ownerName: "User604893Od",
  ownerCode: "L1Y6M",
  spots: 42596,
  prize: "₹16.93 Lakhs",
  winning: 315128,
};

export const LUM_TIERS = ([
  [1, 1, 301888], [2, 2, 45000], [3, 3, 20000], [4, 4, 10000], [5, 5, 6000], [6, 6, 4000], [7, 7, 3000],
  [8, 8, 2500], [9, 9, 2000], [10, 10, 1500], [11, 12, 1000], [13, 15, 800], [16, 20, 600], [21, 28, 400], [29, 38, 300],
  [39, 53, 200], [54, 83, 150], [84, 155, 100], [156, 3630, 60], [3631, 25278, 49],
] as const).map(([from, to, amount]) => ({ from, to, amount }));

// [user, code, team, points, rank, payout, owner]
const rows: [string, string, string, number, number, number, boolean][] = [
  [LUM_REFERENCE.ownerName, LUM_REFERENCE.ownerCode, "T14", 884.5, 1, 301888, true],
  ["User691212", "LZCGT", "T3", 873.5, 2, 45000, false],
  ["Master of cric univ...", "ZK2J3", "T14", 869.5, 3, 20000, false],
  [LUM_REFERENCE.ownerName, LUM_REFERENCE.ownerCode, "T11", 864.5, 4, 10000, true],
  ["User811681", "A4WV8", "T1", 863.5, 5, 6000, false],
  ["User207355Vj", "JCD51", "T1", 859.5, 6, 4000, false],
  ["Gopi2911", "6LDP4", "T3", 858.5, 7, 3000, false],
  ["Master of cric univ...", "ZK2J3", "T13", 857.5, 8, 2500, false],
  [LUM_REFERENCE.ownerName, LUM_REFERENCE.ownerCode, "T13", 852.5, 9, 2000, true],
  ["User576184gs", "466W8", "T21", 848.5, 10, 1500, false],
  ["User859680gz", "ZJOZ7", "T2", 847.5, 11, 1000, false],
  ["Virat 18", "DI5QK", "T1", 846.5, 12, 1000, false],
  ["Sanjay k", "STJ2W", "T1", 843.5, 13, 750, false],
  ["Master of cric univ...", "3ESKW", "T14", 843.5, 13, 750, false],
  ["User904799", "CBOBT", "T19", 837.5, 24, 400, false],
  ["User975262", "N66U8", "T1", 834.5, 25, 400, false],
  ["BIPLAB BARMAN", "6KZPB", "T1", 833.5, 26, 400, false],
  [LUM_REFERENCE.ownerName, LUM_REFERENCE.ownerCode, "T12", 833, 27, 400, true],
  [LUM_REFERENCE.ownerName, LUM_REFERENCE.ownerCode, "T15", 832.5, 28, 350, true],
  ["User130668", "", "T16", 832.5, 28, 350, false],
  ["Manojit", "MFS64", "T1", 810, 85, 100, false],
  ["User457961", "", "T1", 810, 85, 100, false],
  ["User203499OD", "FRPAU", "T2", 809.5, 87, 100, false],
  ["Yashi meri jaan", "", "T13", 809.5, 87, 100, false],
  ["User512173", "38RKY", "T19", 809.5, 87, 100, false],
  // Owner teams not visible in the screenshots: sampled once in the ₹49 band, points descending with rank.
  [LUM_REFERENCE.ownerName, LUM_REFERENCE.ownerCode, "T1", 768.5, 3874, 49, true],
  [LUM_REFERENCE.ownerName, LUM_REFERENCE.ownerCode, "T2", 752, 5216, 49, true],
  [LUM_REFERENCE.ownerName, LUM_REFERENCE.ownerCode, "T3", 741.5, 6643, 49, true],
  [LUM_REFERENCE.ownerName, LUM_REFERENCE.ownerCode, "T4", 729, 8390, 49, true],
  [LUM_REFERENCE.ownerName, LUM_REFERENCE.ownerCode, "T5", 716.5, 10127, 49, true],
  [LUM_REFERENCE.ownerName, LUM_REFERENCE.ownerCode, "T6", 703, 12584, 49, true],
  [LUM_REFERENCE.ownerName, LUM_REFERENCE.ownerCode, "T7", 690.5, 14902, 49, true],
  [LUM_REFERENCE.ownerName, LUM_REFERENCE.ownerCode, "T8", 677, 17266, 49, true],
  [LUM_REFERENCE.ownerName, LUM_REFERENCE.ownerCode, "T9", 664.5, 20431, 49, true],
  [LUM_REFERENCE.ownerName, LUM_REFERENCE.ownerCode, "T10", 651, 23958, 49, true],
];

export function lumEntries(ownerId: string): ContestEntry[] {
  return rows.map(([user, code, team, , , , owner], i) => ({
    id: `owner-lum-rank-${i}`, user, code, team, ...(owner ? { userId: ownerId } : {}),
    players: [], captain: "", viceCaptain: "",
  }));
}
export function lumResults(): ContestResult[] {
  return rows.map(([, , , points, rank, payout], i) => ({ entryId: `owner-lum-rank-${i}`, points, rank, payout }));
}
