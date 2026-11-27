import type { ContestEntry, ContestResult, PlayerRole } from "./contest-model";
import type { GrowthTier } from "./abd-reference";
import uKhan from "@/assets/pakind19-players/u-khan.png.asset.json";
import fYousaf from "@/assets/pakind19-players/f-yousaf.png.asset.json";
import nShafiq from "@/assets/pakind19-players/n-shafiq.png.asset.json";

/** Owner-uploaded completed reference (IND-U19 vs PAK-U19, 14 Nov); display-only, never provider settlement. */
export const PAKIND19_OWNER = {
  id: "c19d4a7e-5b2f-4e81-9a3c-14d0a5f2c619",
  user: "User129903",
  code: "",
  winning: 332896,
  total: 332994,
  spots: 54028,
  prize: "₹21.32 Lakhs",
};
export const PAKIND19_OWNER_TIERS: GrowthTier[] = [
  { from: 1, to: 1, amount: 332000, wasAmount: 220000 },
  ...(
    [
      [2, 2, 100000],
      [3, 3, 55000],
      [4, 4, 22000],
      [5, 5, 15000],
      [22, 28, 600],
      [29, 36, 500],
      [37, 45, 400],
      [46, 55, 300],
      [56, 105, 200],
      [106, 200, 100],
      [201, 7200, 60],
    ] as const
  ).map(([from, to, amount]) => ({ from, to, amount })),
  { from: 7201, to: 30018, amount: 49, wasTo: 20802 },
];
// Prize bands 6–21 were not in the screenshot and stay unavailable rather than invented.
/** Owner's other teams: ₹49 band (ranks 7,201–30,018); rosters never shown. */
const PAKIND19_OWNER_EXTRAS = [
  { team: "T1", rank: 12400, points: 1180, payout: 49 },
  { team: "T2", rank: 18600, points: 1092.5, payout: 49 },
];
const rows: [string, string, string, number, number, number][] = [
  [PAKIND19_OWNER.user, PAKIND19_OWNER.code, "T3", 1766, 1, 332896],
  ["User180356Bo", "974F1", "T1", 1693.5, 2, 100000],
  ["User720899", "QF9EY", "T6", 1678.5, 3, 55000],
  ["User333469tj", "RH7LR", "T1", 1676, 4, 22000],
  ["User524430ns", "UCMPU", "T1", 1673, 5, 12500],
  ["Rsr you", "UQRTP", "T2", 1673, 5, 12500],
  ["User503918", "ZX7VP", "T2", 1648.5, 7, 8000],
  ["User281378", "FEQOK", "T1", 1644, 8, 4000],
];
const OWNER_ROW = 0;
export function pakind19OwnerEntries(ownerId: string): ContestEntry[] {
  return rows
    .map(([user, code, team], i) => ({
      id: `owner-pakind19-rank-${i}`,
      user,
      code,
      team,
      ...(i === OWNER_ROW ? { userId: ownerId } : {}),
      players: [],
      captain: "",
      viceCaptain: "",
    }))
    .concat(
      PAKIND19_OWNER_EXTRAS.map((x) => ({
        id: `owner-pakind19-${x.team.toLowerCase()}`,
        user: PAKIND19_OWNER.user,
        code: PAKIND19_OWNER.code,
        team: x.team,
        userId: ownerId,
        players: [],
        captain: "",
        viceCaptain: "",
      })),
    );
}
export function pakind19OwnerResults(): ContestResult[] {
  return rows
    .map(([, , , points, rank, payout], i) => ({ entryId: `owner-pakind19-rank-${i}`, points, rank, payout }))
    .concat(
      PAKIND19_OWNER_EXTRAS.map((x) => ({
        entryId: `owner-pakind19-${x.team.toLowerCase()}`,
        points: x.points,
        rank: x.rank,
        payout: x.payout,
      })),
    );
}
// Effective screenshot points (C 2×, VC 1.5×). Side 0 = PAK-U19, 1 = IND-U19.
const roster: [string, PlayerRole, 0 | 1, number, boolean, string?][] = [
  ["A Qadir", "WK", 0, 243, true],
  ["U Khan", "BAT", 0, 450, true, uKhan.url],
  ["F Yousaf", "BAT", 0, 123, true, fYousaf.url],
  ["A Sehwag", "BAT", 1, 122, true],
  ["L Raichandani", "BAT", 1, 116, true],
  ["M Ulva", "BAT", 1, 126, true],
  ["A Rajput", "AR", 1, 91, false],
  ["M Chauhan", "AR", 1, 96, true],
  ["Rizwanullah", "AR", 0, 133, true],
  ["K Patel", "BOWL", 1, 163, true],
  ["N Shafiq", "BOWL", 0, 103, true, nShafiq.url],
];
const C = 1,
  VC = 0;
export function pakind19OwnerTeam(contestId: string, entry: ContestEntry, sides: [string, string]) {
  if (contestId !== PAKIND19_OWNER.id || entry.id !== `owner-pakind19-rank-${OWNER_ROW}`) return null;
  const players = roster.map(([name, role, side, , , image], i) => ({
    id: `pakind19-t3-p${i}`,
    name,
    role,
    side: sides[side],
    ...(image ? { image } : {}),
  }));
  const captain = players[C],
    vice = players[VC];
  if (!captain || !vice) return null;
  return {
    entry: { ...entry, players, captain: captain.id, viceCaptain: vice.id },
    scores: roster.map(([name, , , pts], i) => ({ name, pts: pts / (i === C ? 2 : i === VC ? 1.5 : 1) })),
    dreamIds: players.filter((_, i) => roster[i]?.[4]).map((p) => p.id),
    codes: ["PAK-U19", "IND-U19"] as [string, string],
  };
}
