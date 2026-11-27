import type { ContestEntry, ContestResult, PlayerRole, PlayerScore } from "./contest-model";
import { breakup } from "./prize-breakup";
import mooney from "@/assets/stw-players/mooney.png.asset.json";
import litchfield from "@/assets/stw-players/litchfield.png.asset.json";
import knight from "@/assets/stw-players/knight.png.asset.json";
import devine from "@/assets/stw-players/devine.png.asset.json";
import kemp from "@/assets/stw-players/kemp.png.asset.json";
import king from "@/assets/stw-players/king.png.asset.json";

/** Owner's private ST-W–PS-W screenshot fixture; display-only, never API settlement. */
export const STW_REFERENCE = {
  id: "c41e7b52-9d3a-4f68-b2e5-6a8f0d1c3e97",
  ownerName: "User946734",
  ownerCode: "KYC1S",
  spots: 120033,
  prize: "₹47.98 Lakhs",
  winning: 49,
};

const TOP = [49, 230000, 120000, 60000, 30000, 20000];
export function stwTiers() {
  const top = TOP.map((amount, i) => ({ from: i + 1, to: i + 1, amount }));
  const tail = breakup(STW_REFERENCE.prize, STW_REFERENCE.spots, TOP[0])
    .filter(t => t.to > TOP.length).map(t => ({ ...t, from: Math.max(TOP.length + 1, t.from) }));
  return [...top, ...tail];
}

// [user, code, team, points, rank, payout, owner] — exactly the five screenshot rows.
const STW_ROWS: [string, string, string, number, number, number, boolean][] = [
  [STW_REFERENCE.ownerName, STW_REFERENCE.ownerCode, "T1", 1172.5, 1, 49, true],
  ["User667101", "", "T4", 1162, 2, 230000, false],
  ["User917856", "FAH06", "T2", 1151.5, 3, 120000, false],
  ["User705291zT", "AZWMB", "T1", 1148.5, 4, 60000, false],
  ["User708570", "ORYVZ", "T3", 1147.5, 5, 30000, false],
];
export function stwEntries(ownerId: string): ContestEntry[] {
  return STW_ROWS.map(([user, code, team, , , , owner], i) => ({
    id: `owner-stw-rank-${i}`, user, code, team, ...(owner ? { userId: ownerId } : {}),
    players: [], captain: "", viceCaptain: "",
  }));
}
export function stwResults(): ContestResult[] {
  return STW_ROWS.map(([, , , points, rank, payout], i) => ({ entryId: `owner-stw-rank-${i}`, points, rank, payout }));
}

// Effective screenshot points (C 2×, VC 1.5× applied). "a" = ST-W (light labels), "b" = PS-W.
const firstTeam: [string, PlayerRole, "a" | "b", number, boolean, string?][] = [
  ["B Mooney", "WK", "b", 296, true, mooney.url],
  ["P Litchfield", "BAT", "a", 74, true, litchfield.url], ["A Learoyd", "BAT", "a", 44, false], ["L Harris", "BAT", "a", 67, true], ["H Knight", "BAT", "a", 49, true, knight.url],
  ["S Devine", "AR", "b", 211.5, true, devine.url], ["J Barsby", "AR", "a", 53, true], ["F Kemp", "AR", "b", 78, true, kemp.url],
  ["A King", "BOWL", "b", 166, true, king.url], ["H Darlington", "BOWL", "a", 47, false], ["C Ainsworth", "BOWL", "b", 87, true],
];
const CAPTAIN = "B Mooney";
const VICE = "S Devine";
/** Private screenshot team only; never supplies API scoring or settlement inputs. */
export function stwFirstTeam(contestId: string, entry: ContestEntry, sides: [string, string]) {
  if (contestId !== STW_REFERENCE.id || entry.id !== "owner-stw-rank-0") return null;
  const players = firstTeam.map(([name, role, side, , , image], i) => ({ id: `stw-t1-player-${i}`, name, role, side: sides[side === "a" ? 0 : 1], ...(image ? { image } : {}) }));
  const scores: PlayerScore[] = firstTeam.map(([name, , , effective]) => ({ name, pts: effective / (name === CAPTAIN ? 2 : name === VICE ? 1.5 : 1) }));
  return {
    entry: { ...entry, players, captain: "stw-t1-player-0", viceCaptain: "stw-t1-player-5" }, scores,
    dreamIds: players.filter((_, i) => firstTeam[i]?.[4]).map(player => player.id),
    codes: ["ST-W", "PS-W"] as [string, string],
  };
}
