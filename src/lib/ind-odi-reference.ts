import type { ContestEntry, ContestResult, PlayerRole, PlayerScore } from "./contest-model";
import seifert from "@/assets/ind-players/t-seifert-full.png.asset.json";
import kohli from "@/assets/ind-players/v-kohli-full.png.asset.json";
import gill from "@/assets/ind-players/s-gill-full.png.asset.json";
import phillips from "@/assets/ind-players/g-phillips-full.png.asset.json";
import santner from "@/assets/ind-players/m-santner-full.png.asset.json";
import kamboj from "@/assets/ind-players/a-kamboj-full.png.asset.json";
import singh from "@/assets/ind-players/a-singh-full.png.asset.json";
import tickner from "@/assets/ind-players/b-tickner-full.png.asset.json";
import jamieson from "@/assets/ind-players/k-jamieson-full.png.asset.json";
import duffy from "@/assets/ind-players/j-duffy-full.png.asset.json";
import brar from "@/assets/ind-players/g-brar-full.png.asset.json";
import latham from "@/assets/ind-players/t-latham-full.png.asset.json";
import nsmith from "@/assets/ind-players/n-smith-full.png.asset.json";

/** Owner's private IND–NZ 1st ODI screenshot fixture; display-only, never API settlement. */
export const IND_ODI_REFERENCE = {
  id: "7c2e9a41-5d3b-4f80-b6e1-9a4c2d7f0b58",
  ownerName: "King",
  ownerCode: "",
  spots: 304083,
  prize: "₹1.20 Crores",
  winning: 49,
};

export const IND_ODI_TIERS = ([
  [1, 1, 1989920], [2, 2, 500000], [3, 3, 250000], [4, 4, 120000], [5, 5, 60000], [6, 6, 30000], [7, 7, 15000],
  [8, 8, 10000], [9, 10, 7000], [11, 12, 3000], [13, 15, 2000], [16, 20, 1500], [21, 40, 1000], [41, 90, 600],
  [91, 150, 400], [151, 400, 200], [401, 4400, 100], [4401, 39670, 60], [39671, 170792, 49],
] as const).map(([from, to, amount]) => ({ from, to, amount }));

// [user, code, team, points, rank, payout, owner] — screenshot rows, then the owner's other two teams.
const rows: [string, string, string, number, number, number, boolean][] = [
  ["User430917", "K7DQ2", "T4", 1349, 3, 250000, false],
  ["User194168", "HANJ4", "T6", 1358, 1, 1989920, false],
  ["User868569", "5UX5Y", "T3", 1356, 2, 500000, false],
  ["Baidhara", "MISRW", "T2", 1348, 4, 120000, false],
  ["User998219", "IFCLN", "T1", 1346.5, 5, 45000, false],
  ["User673882Xa", "", "T1", 1346.5, 5, 45000, false],
  ["User208217ma", "QNDWU", "T4", 1345, 7, 15000, false],
  ["User792940FE", "UOM53", "T1", 1342, 8, 10000, false],
  ["User581249BG", "EGETK", "T1", 1341, 9, 7000, false],
  ["User742203", "TAUBG", "T3", 1341, 9, 7000, false],
  ["Bkm11", "TV50A", "T2", 1338, 11, 3000, false],
  [IND_ODI_REFERENCE.ownerName, IND_ODI_REFERENCE.ownerCode, "T2", 1012, 45210, 49, true],
  ["User581902", "", "T1", 987.5, 61230, 49, false],
];

export function indOdiEntries(ownerId: string): ContestEntry[] {
  return rows.map(([user, code, team, , , , owner], i) => ({
    id: `owner-indodi-rank-${i}`, user, code, team, ...(owner ? { userId: ownerId } : {}),
    players: [], captain: "", viceCaptain: "",
  }));
}
export function indOdiResults(): ContestResult[] {
  return rows.map(([, , , points, rank, payout], i) => ({ entryId: `owner-indodi-rank-${i}`, points, rank, payout }));
}

/** Match screenshot labels only; retain persisted IDs, ownership and frozen settlement. */
export function indOdiPresentation<T extends { id: string; private_testing?: boolean; finalized_at: string | null; entries: ContestEntry[] }>(contest: T): T {
  if (contest.id !== IND_ODI_REFERENCE.id || !contest.private_testing || !contest.finalized_at) return contest;
  const labels = indOdiEntries("");
  return { ...contest, entries: contest.entries.map(entry => {
    const label = labels.find(row => row.id === entry.id);
    return label ? { ...entry, user: label.user, code: label.code, team: label.team } : entry;
  }) };
}

// Effective screenshot points (C 2×, VC 1.5× applied). "a" = light labels (NZ), as in the footer legend.
const firstTeam: [string, PlayerRole, "a" | "b", number, boolean, string][] = [
  ["T Seifert", "WK", "a", 78, true, seifert.url],
  ["V Kohli", "BAT", "b", 332, true, kohli.url], ["S Gill", "BAT", "b", 65, true, gill.url],
  ["G Phillips", "AR", "a", 60, true, phillips.url], ["M Santner", "AR", "a", 16, false, santner.url],
  ["A Kamboj", "BOWL", "b", 132, true, kamboj.url], ["A Singh", "BOWL", "b", 246, true, singh.url], ["B Tickner", "BOWL", "a", 87, true, tickner.url],
  ["K Jamieson", "BOWL", "a", 62, true, jamieson.url], ["J Duffy", "BOWL", "a", 141, true, duffy.url], ["G Brar", "BOWL", "b", 139, true, brar.url],
];
const CAPTAIN = "V Kohli";
const VICE = "A Singh";
const secondTeam: typeof firstTeam = [
  ...firstTeam.slice(0, 1),
  ["T Latham", "WK", "a", 15, false, latham.url],
  ["V Kohli", "BAT", "b", 249, true, kohli.url],
  ...firstTeam.slice(2, 4), ...firstTeam.slice(5, 6),
  ["A Singh", "BOWL", "b", 328, true, singh.url],
  ...firstTeam.slice(7),
];
// King T4 (rank 3): A Singh C, V Kohli VC, Santner + N Smith instead of Latham.
const kingTeam: typeof firstTeam = [
  ...firstTeam.slice(0, 1),
  ["V Kohli", "BAT", "b", 249, true, kohli.url], ...firstTeam.slice(2, 5),
  ["N Smith", "AR", "a", 54, true, nsmith.url],
  ["A Singh", "BOWL", "b", 328, true, singh.url], ...firstTeam.slice(5, 6), ...firstTeam.slice(7, 8), ...firstTeam.slice(9),
];
/** Private screenshot team only; never supplies API scoring or settlement inputs. */
export function indOdiFirstTeam(contestId: string, entry: ContestEntry, sides: [string, string]) {
  if (contestId !== IND_ODI_REFERENCE.id || !["owner-indodi-rank-0", "owner-indodi-rank-1", "owner-indodi-rank-2"].includes(entry.id)) return null;
  const second = entry.id !== "owner-indodi-rank-1";
  const roster = entry.id === "owner-indodi-rank-0" ? kingTeam : second ? secondTeam : firstTeam;
  const captainName = second ? "A Singh" : CAPTAIN;
  const viceName = second ? "V Kohli" : VICE;
  const label = indOdiEntries("").find(row => row.id === entry.id);
  const players = roster.map(([name, role, side, , , image], i) => ({ id: `indodi-${entry.id}-player-${i}`, name, role, side: sides[side === "a" ? 0 : 1], image }));
  const scores: PlayerScore[] = roster.map(([name, , , effective]) => ({ name, pts: effective / (name === captainName ? 2 : name === viceName ? 1.5 : 1) }));
  return {
    entry: { ...entry, ...(label ? { user: label.user, code: label.code, team: label.team } : {}), players, captain: players.find(p => p.name === captainName)?.id ?? "", viceCaptain: players.find(p => p.name === viceName)?.id ?? "" }, scores,
    dreamIds: players.filter((_, i) => roster[i]?.[4]).map(player => player.id),
    codes: ["NZ", "IND"] as [string, string],
  };
}
