import type { ContestEntry, ContestResult, PlayerRole } from "./contest-model";
import type { GrowthTier } from "./abd-reference";

/** Owner-uploaded completed reference; never provider scoring or automatic settlement. */
export const RDCYLS13_OWNER = {
  id: "ff136fa2-64a7-450d-a0b1-13c011d11e01",
  user: "S h s",
  code: "TG4DQ",
  winning: 338400,
  total: 338912,
  spots: 59172,
  prize: "₹23.52 Lakhs",
};
export const RDCYLS13_OWNER_TIERS: GrowthTier[] = [
  { from: 1, to: 1, amount: 338400, wasAmount: 260000 },
  ...(
    [
      [2, 2, 130000],
      [3, 3, 75000],
      [4, 4, 40000],
      [5, 5, 20000],
      [22, 28, 600],
      [29, 36, 500],
      [37, 45, 400],
      [46, 55, 300],
      [56, 105, 200],
      [106, 207, 100],
      [208, 9002, 60],
    ] as const
  ).map(([from, to, amount]) => ({ from, to, amount })),
  { from: 9003, to: 32402, amount: 49, wasTo: 26002 },
];
// Missing prize bands 6–21 remain unavailable rather than invented.
export const RDCYLS13_OWNER_EXTRAS = Array.from({ length: 10 }, (_, i) => ({
  team: `T${i + 1}`,
  rank: i < 2 ? 2500 + i * 3800 : 10100 + (i - 2) * 2800,
  points: i < 2 ? 760 - i * 40 : 680 - (i - 2) * 18,
  payout: i < 2 ? 60 : 49,
}));
const rows: [string, string, string, number, number, number][] = [
  [RDCYLS13_OWNER.user, RDCYLS13_OWNER.code, "T11", 933.5, 1, 338400],
  ["User760066eV", "9ZYV2", "T2", 924, 2, 102500],
  ["User875766AF", "URJDJ", "T6", 924, 2, 102500],
  ["User794338", "", "T1", 915.5, 4, 30000],
  ["User276501dS", "ZI7IT", "T1", 915.5, 4, 30000],
  ["User818501pB", "B7JHG", "T3", 914, 6, 10000],
  ["User108633jW", "KT5GZ", "T1", 912, 7, 5333.33],
  ["User549540", "XKHHU", "T14", 912, 7, 5333.33],
  ["Antony", "", "T2", 912, 7, 5333.33],
];
export function rdcyls13OwnerEntries(ownerId: string): ContestEntry[] {
  return rows
    .map(([user, code, team], i) => ({
      id: `owner-rdcyls13-rank-${i}`,
      user,
      code,
      team,
      ...(i === 0 ? { userId: ownerId } : {}),
      players: [],
      captain: "",
      viceCaptain: "",
    }))
    .concat(
      RDCYLS13_OWNER_EXTRAS.map((x) => ({
        id: `owner-rdcyls13-${x.team.toLowerCase()}`,
        user: RDCYLS13_OWNER.user,
        code: RDCYLS13_OWNER.code,
        team: x.team,
        userId: ownerId,
        players: [],
        captain: "",
        viceCaptain: "",
      })),
    );
}
export function rdcyls13OwnerResults(): ContestResult[] {
  return rows
    .map(([, , , points, rank, payout], i) => ({
      entryId: `owner-rdcyls13-rank-${i}`,
      points,
      rank,
      payout,
    }))
    .concat(
      RDCYLS13_OWNER_EXTRAS.map((x) => ({
        entryId: `owner-rdcyls13-${x.team.toLowerCase()}`,
        points: x.points,
        rank: x.rank,
        payout: x.payout,
      })),
    );
}
const roster: [string, PlayerRole, 0 | 1, number, boolean][] = [
  ["N Pooran", "WK", 0, 68, true],
  ["P Salt", "WK", 0, 58, true],
  ["T Moores", "WK", 1, 96, true],
  ["B King", "BAT", 0, 284, true],
  ["J Holder", "AR", 1, 41, true],
  ["D Willey", "AR", 1, 34, false],
  ["K Janat", "AR", 1, 115.5, true],
  ["K Paul", "AR", 0, 17, false],
  ["C Jordan", "BOWL", 0, 56, true],
  ["M Theekshana", "BOWL", 0, 53, true],
  ["N Shah", "BOWL", 1, 111, true],
];
export function rdcyls13OwnerTeam(contestId: string, entry: ContestEntry, sides: [string, string]) {
  if (contestId !== RDCYLS13_OWNER.id || entry.id !== "owner-rdcyls13-rank-0") return null;
  const players = roster.map(([name, role, side], i) => ({
    id: `rdcyls13-t11-p${i}`,
    name,
    role,
    side: sides[side],
  }));
  const captain = players[3],
    vice = players[6];
  if (!captain || !vice) return null;
  return {
    entry: { ...entry, players, captain: captain.id, viceCaptain: vice.id },
    scores: roster.map(([name, , , pts], i) => ({
      name,
      pts: pts / (i === 3 ? 2 : i === 6 ? 1.5 : 1),
    })),
    dreamIds: players.filter((_, i) => roster[i]?.[4]).map((p) => p.id),
    codes: ["RDC", "YLS"] as [string, string],
  };
}
