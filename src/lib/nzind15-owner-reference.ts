import type { ContestEntry, ContestResult, PlayerRole } from "./contest-model";
import type { GrowthTier } from "./abd-reference";

export const NZIND15_OWNER = {
  id: "f15a6d3c-7b21-4f86-9e0b-15d0a5f2c716",
  user: "User331017",
  code: "3W0LK",
  winning: 1776320,
  spots: 285180,
  prize: "₹1.12 Crores",
  total: 1778510,
};
export const NZIND15_OWNER_TIERS: GrowthTier[] = [
  { from: 1, to: 1, amount: 1776320, wasAmount: 1400000 },
  ...(
    [
      [2, 2, 550000],
      [3, 3, 270000],
      [4, 4, 120000],
      [5, 5, 60000],
      [6, 6, 30000],
      [7, 7, 20000],
      [8, 8, 15000],
      [9, 9, 10000],
      [10, 10, 8500],
      [16, 22, 2500],
      [23, 33, 1700],
      [34, 55, 1000],
      [56, 100, 700],
      [101, 190, 400],
      [191, 490, 200],
      [491, 4490, 100],
      [4491, 43205, 60],
    ] as const
  ).map(([from, to, amount]) => ({ from, to, amount })),
  { from: 43206, to: 155525, amount: 49, wasTo: 124805 },
];
// Missing ranks 11–15 remain unknown. Extra points/ranks are private estimates, not API results.
export const NZIND15_EXTRAS = Array.from({ length: 31 }, (_, i) => {
  const kind = i % 3;
  const bandIndex = Math.floor(i / 3);
  return {
    team: `T${i + 1}`,
    payout: kind === 0 ? 100 : kind === 1 ? 60 : 49,
    rank:
      kind === 0
        ? 600 + bandIndex * 350
        : kind === 1
          ? 5000 + bandIndex * 3600
          : 45000 + bandIndex * 10000,
    points:
      kind === 0
        ? 1450 - bandIndex * 6
        : kind === 1
          ? 1350 - bandIndex * 11
          : 1180 - bandIndex * 18,
  };
});
const rows: [string, string, string, number, number, number][] = [
  [NZIND15_OWNER.user, NZIND15_OWNER.code, "T32", 1609, 1, 1776320],
  ["User406459", "HP1JE", "T1", 1588, 2, 550000],
  ["User491974", "BVOW5", "T6", 1586, 3, 270000],
  ["User574133LW", "QAC5V", "T1", 1584, 4, 120000],
  ["Robin yadav 4954", "", "T1", 1583.5, 5, 60000],
  ["User155867IP", "UXSYK", "T1", 1576.5, 6, 30000],
  ["User745179", "0VUC6", "T3", 1576, 7, 20000],
  ["Robin yadav 4954", "", "T4", 1574.5, 8, 15000],
  ["User289249nt", "L5F5I", "T1", 1573, 9, 10000],
  ["User855699we", "ICVA0", "T4", 1572.5, 10, 8500],
];
export function nzind15OwnerEntries(ownerId: string): ContestEntry[] {
  return rows
    .map(([user, code, team], i) => ({
      id: `owner-nzind15-rank-${i}`,
      user,
      code,
      team,
      ...(i === 0 ? { userId: ownerId } : {}),
      players: [],
      captain: "",
      viceCaptain: "",
    }))
    .concat(
      NZIND15_EXTRAS.map(({ team }) => ({
        id: `owner-nzind15-${team.toLowerCase()}`,
        user: NZIND15_OWNER.user,
        code: NZIND15_OWNER.code,
        team,
        userId: ownerId,
        players: [],
        captain: "",
        viceCaptain: "",
      })),
    );
}
export function nzind15OwnerResults(): ContestResult[] {
  return rows
    .map(([, , , points, rank, payout], i) => ({
      entryId: `owner-nzind15-rank-${i}`,
      points,
      rank,
      payout,
    }))
    .concat(
      NZIND15_EXTRAS.map(({ team, points, rank, payout }) => ({
        entryId: `owner-nzind15-${team.toLowerCase()}`,
        points,
        rank,
        payout,
      })),
    );
}
const roster: [string, PlayerRole, 0 | 1, number][] = [
  ["I Kishan", "WK", 1, 98],
  ["W Young", "BAT", 0, 46],
  ["M Santner", "AR", 0, 173],
  ["M Bracewell", "AR", 0, 95],
  ["A Patel", "AR", 1, 243],
  ["M Siraj", "BOWL", 1, 139],
  ["A Singh", "BOWL", 1, 382],
  ["J Duffy", "BOWL", 0, 146],
  ["Y Thakur", "BOWL", 1, 85],
  ["A Nabi", "BOWL", 1, 83],
  ["M Fisher", "BOWL", 0, 119],
];
export function nzind15OwnerTeam(contestId: string, entry: ContestEntry, sides: [string, string]) {
  if (contestId !== NZIND15_OWNER.id || entry.id !== "owner-nzind15-rank-0") return null;
  const players = roster.map(([name, role, side], i) => ({
    id: `nzind15-t32-p${i}`,
    name,
    role,
    side: sides[side],
  }));
  const captain = players[6],
    vice = players[4];
  if (!captain || !vice) return null;
  return {
    entry: { ...entry, players, captain: captain.id, viceCaptain: vice.id },
    scores: roster.map(([name, , , pts], i) => ({
      name,
      pts: pts / (i === 6 ? 2 : i === 4 ? 1.5 : 1),
    })),
    dreamIds: players.map((p) => p.id),
    codes: ["NZ", "IND"] as [string, string],
  };
}
