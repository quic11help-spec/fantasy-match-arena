import type { ContestEntry, ContestResult, PlayerRole, PlayerScore } from "./contest-model";
import type { GrowthTier } from "./abd-reference";
import bouchier from "@/assets/mrw-players/bouchier.png.asset.json";
import wareham from "@/assets/mrw-players/wareham.png.asset.json";
import matthews from "@/assets/mrw-players/matthews.png.asset.json";
import mcgrath from "@/assets/mrw-players/mcgrath.png.asset.json";
import molineux from "@/assets/mrw-players/molineux.png.asset.json";
import ecclestone from "@/assets/mrw-players/ecclestone.png.asset.json";
import illingworth from "@/assets/mrw-players/illingworth.png.asset.json";

/** Owner's private AS-W–MR-W (WBBL 13th match, 7 Nov) screenshot fixture; display-only, never API settlement. */
export const MRW_REFERENCE = {
  id: "8e3f5a71-6c2b-4d94-a1e8-7b5d9c0f2a36",
  ownerName: "User161373fM",
  ownerCode: "",
  spots: 87765,
  prize: "₹34.49 Lakhs",
  /** First place ₹5,96,320 plus two ₹49 teams. */
  winning: 596418,
};

export const MRW_TIERS: GrowthTier[] = [
  { from: 1, to: 1, amount: 596320, wasAmount: 220000 },
  ...([
    [2, 2, 100000], [3, 3, 55000], [4, 4, 22000], [5, 5, 15000], [6, 6, 10000], [7, 7, 8000], [8, 8, 4000], [9, 9, 3000],
    [10, 10, 2000], [11, 11, 1000], [12, 15, 800], [16, 21, 700], [22, 28, 600], [29, 36, 500], [37, 45, 400],
    [46, 55, 300], [56, 105, 200], [106, 200, 100], [201, 7200, 60],
  ] as const).map(([from, to, amount]) => ({ from, to, amount })),
  { from: 7201, to: 51522, amount: 49, wasTo: 20802 },
];

// [user, code, team, points, rank, payout, owner] — screenshot leaderboard plus the owner's three lower teams.
const rows: [string, string, string, number, number, number, boolean][] = [
  [MRW_REFERENCE.ownerName, MRW_REFERENCE.ownerCode, "T4", 1186, 1, 596320, true],
  ["User425794", "O9GU4", "T1", 1172, 2, 100000, false],
  ["User610724Wx", "GQF33", "T1", 1169.5, 3, 38500, false],
  ["User734962", "WQRG4", "T1", 1169.5, 3, 38500, false],
  ["User103142", "U4639", "T1", 1151.5, 5, 12500, false],
  ["User875898", "CBXRH", "T1", 1151.5, 5, 12500, false],
  ["Om", "3NQLB", "T1", 1149, 7, 8000, false],
  ["Indian", "FMB66", "T2", 1144, 8, 4000, false],
  ["User281936mE", "", "T2", 1139.5, 9, 3000, false],
  ["User711184", "RBAY2", "T1", 1133, 10, 2000, false],
  ["Jk1971", "9BYI0", "T11", 1130.5, 12, 800, false],
  ["User413805", "WASL9", "T1", 1128.5, 13, 800, false],
  ["User568778HM", "YEUQO", "T1", 1128, 14, 800, false],
  ["User369716", "735DA", "T1", 1127, 15, 750, false],
  ["User661510ww", "O0PUG", "T1", 1127, 15, 750, false],
  ["User207355Vj", "JCD51", "T1", 1125, 17, 700, false],
  ["User331194", "JJXPD", "T2", 1125, 17, 700, false],
  ["User914924hD", "MNI0C", "T1", 1121.5, 19, 700, false],
  ["NOTHABAR", "JPIZT", "T9", 1121, 20, 700, false],
  ["User904828", "E0J7B", "T1", 1119, 21, 700, false],
  [MRW_REFERENCE.ownerName, MRW_REFERENCE.ownerCode, "T1", 702, 18642, 49, true],
  [MRW_REFERENCE.ownerName, MRW_REFERENCE.ownerCode, "T2", 641.5, 33917, 49, true],
  [MRW_REFERENCE.ownerName, MRW_REFERENCE.ownerCode, "T3", 548, 63208, 0, true],
];

export function mrwEntries(ownerId: string): ContestEntry[] {
  return rows.map(([user, code, team, , , , owner], i) => ({
    id: `owner-mrw-rank-${i}`, user, code, team, ...(owner ? { userId: ownerId } : {}),
    players: [], captain: "", viceCaptain: "",
  }));
}
export function mrwResults(): ContestResult[] {
  return rows.map(([, , , points, rank, payout], i) => ({ entryId: `owner-mrw-rank-${i}`, points, rank, payout }));
}

// Effective screenshot points (C 2×, VC 1.5× applied). "a" = MR-W (light labels), "b" = AS-W.
const firstTeam: [string, PlayerRole, "a" | "b", number, boolean, string?][] = [
  ["B Patterson", "WK", "b", 36, true],
  ["C Webb", "BAT", "a", 156, true], ["M Bouchier", "BAT", "b", 96, true, bouchier.url],
  ["G Wareham", "AR", "a", 378, true, wareham.url], ["H Matthews", "AR", "a", 138, true, matthews.url], ["T McGrath", "AR", "b", 58, true, mcgrath.url],
  ["E Larosa", "AR", "b", 22, false], ["S Molineux", "AR", "a", 32, false, molineux.url],
  ["S Ecclestone", "BOWL", "b", 52, true, ecclestone.url], ["M Illingworth", "BOWL", "a", 113, true, illingworth.url], ["T Vlaeminck", "BOWL", "a", 105, true],
];
const CAPTAIN = "G Wareham";
const VICE = "C Webb";
/** Private screenshot team only; never supplies API scoring or settlement inputs. */
export function mrwFirstTeam(contestId: string, entry: ContestEntry, sides: [string, string]) {
  if (contestId !== MRW_REFERENCE.id || entry.id !== "owner-mrw-rank-0") return null;
  // Contest header lists AS-W first; the screenshot ground lists MR-W first.
  const [asw, mrw] = sides;
  const players = firstTeam.map(([name, role, side, , , image], i) => ({ id: `mrw-t4-player-${i}`, name, role, side: side === "a" ? mrw : asw, ...(image ? { image } : {}) }));
  const scores: PlayerScore[] = firstTeam.map(([name, , , effective]) => ({ name, pts: effective / (name === CAPTAIN ? 2 : name === VICE ? 1.5 : 1) }));
  return {
    entry: { ...entry, players, captain: "mrw-t4-player-3", viceCaptain: "mrw-t4-player-1" }, scores,
    dreamIds: players.filter((_, i) => firstTeam[i]?.[4]).map(player => player.id),
    codes: ["AS-W", "MR-W"] as [string, string],
    groundFirst: 1 as const,
  };
}
