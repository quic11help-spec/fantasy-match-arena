import type { ContestEntry, ContestResult, PlayerRole } from "./contest-model";
import type { GrowthTier } from "./abd-reference";

/** Owner-uploaded completed reference (ABA vs EME, 14 Nov); display-only, never provider settlement. */
export const ABAEME14_OWNER = {
  id: "a14e0e3e-1c2d-4b5a-8e9f-14d0a5f2c714",
  user: "User362174Qz",
  code: "NSAVQ",
  winning: 317702.4,
  total: 317849.4,
  spots: 53146,
  prize: "₹20.91 Lakhs",
};
export const ABAEME14_OWNER_TIERS: GrowthTier[] = [
  { from: 1, to: 1, amount: 317702.4, wasAmount: 260000 },
  ...(
    [
      [2, 2, 120000],
      [3, 3, 60000],
      [4, 4, 30000],
      [5, 5, 18000],
      [22, 28, 600],
      [29, 36, 500],
      [37, 45, 400],
      [46, 55, 300],
      [56, 75, 200],
      [76, 101, 100],
      [102, 8280, 60],
    ] as const
  ).map(([from, to, amount]) => ({ from, to, amount })),
  { from: 8281, to: 28628, amount: 49, wasTo: 23920 },
];
// Prize bands 6–21 were not in the screenshot and stay unavailable rather than invented.
/** Owner's other teams: ₹49 band (ranks 8,281–28,628); rosters never shown. */
const ABAEME14_OWNER_EXTRAS = [
  { team: "T1", rank: 12800, points: 905, payout: 49 },
  { team: "T2", rank: 19400, points: 870, payout: 49 },
  { team: "T3", rank: 25100, points: 842.5, payout: 49 },
];
const rows: [string, string, string, number, number, number][] = [
  [ABAEME14_OWNER.user, ABAEME14_OWNER.code, "T4", 1095, 1, 317702.4],
  ["Ganpati bappa morya", "AY1OK", "T1", 1093, 2, 120000],
  ["User156082", "WVRQ3", "T2", 1082, 3, 60000],
  ["deroga jee", "RH9TZ", "T2", 1062, 4, 14000],
  ["TonyStark", "33HEL", "T2", 1062, 4, 14000],
  ["User820210Az", "8R6O9", "T2", 1062, 4, 14000],
  ["ChAmPioN 18", "16FWZ", "T2", 1062, 4, 14000],
  ["DA0A8", "DA0A8", "T2", 1062, 4, 14000],
  ["User538678", "NUJ8I", "T11", 1053.5, 9, 0],
];
const OWNER_ROW = 0;
const extraId = (team: string) => `owner-abaeme14-${team.toLowerCase()}`;
export function abaeme14OwnerEntries(ownerId: string): ContestEntry[] {
  return rows
    .map(([user, code, team], i) => ({
      id: `owner-abaeme14-rank-${i}`,
      user,
      code,
      team,
      ...(i === OWNER_ROW ? { userId: ownerId } : {}),
      players: [],
      captain: "",
      viceCaptain: "",
    }))
    .concat(
      ABAEME14_OWNER_EXTRAS.map((x) => ({
        id: extraId(x.team),
        user: ABAEME14_OWNER.user,
        code: ABAEME14_OWNER.code,
        team: x.team,
        userId: ownerId,
        players: [],
        captain: "",
        viceCaptain: "",
      })),
    );
}
export function abaeme14OwnerResults(): ContestResult[] {
  return rows
    .map(([, , , points, rank, payout], i) => ({ entryId: `owner-abaeme14-rank-${i}`, points, rank, payout }))
    .concat(ABAEME14_OWNER_EXTRAS.map((x) => ({ entryId: extraId(x.team), points: x.points, rank: x.rank, payout: x.payout })));
}
// Effective screenshot points (C 2×, VC 1.5×). Side 0 = ABA, 1 = EME.
const roster: [string, PlayerRole, 0 | 1, number, boolean][] = [
  ["T Kohler-Cadmore", "WK", 1, 16, true],
  ["P Walter", "BAT", 0, 55, true],
  ["C Green", "AR", 0, 316, true],
  ["A Russell", "AR", 1, 88, true],
  ["D Wiese", "AR", 1, 156, true],
  ["L Livingstone", "AR", 0, 135, true],
  ["de Silva", "AR", 1, 153, true],
  ["D Pretorius", "BOWL", 0, 39, true],
  ["T Boult", "BOWL", 1, 3, false],
  ["M Arfan", "BOWL", 0, 47, true],
  ["A Joseph", "BOWL", 0, 87, true],
];
const C = 2,
  VC = 4;
export function abaeme14OwnerTeam(contestId: string, entry: ContestEntry, sides: [string, string]) {
  if (contestId !== ABAEME14_OWNER.id || entry.id !== `owner-abaeme14-rank-${OWNER_ROW}`) return null;
  const players = roster.map(([name, role, side], i) => ({ id: `abaeme14-t4-p${i}`, name, role, side: sides[side] }));
  const captain = players[C],
    vice = players[VC];
  if (!captain || !vice) return null;
  return {
    entry: { ...entry, players, captain: captain.id, viceCaptain: vice.id },
    scores: roster.map(([name, , , pts], i) => ({ name, pts: pts / (i === C ? 2 : i === VC ? 1.5 : 1) })),
    dreamIds: players.filter((_, i) => roster[i]?.[4]).map((p) => p.id),
    codes: ["ABA", "EME"] as [string, string],
  };
}
