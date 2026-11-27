import type { ContestEntry, ContestResult, PlayerRole } from "./contest-model";
import type { GrowthTier } from "./abd-reference";
import wolvaardt from "@/assets/pswasw14-players/l-wolvaardt.png.asset.json";
import devine from "@/assets/stw-players/devine.png.asset.json";
import bouchier from "@/assets/mrw-players/bouchier.png.asset.json";
import king from "@/assets/stw-players/king.png.asset.json";
import mcgrath from "@/assets/mrw-players/mcgrath.png.asset.json";
import sana from "@/assets/psw-players/f-sana.png.asset.json";

/** Owner-uploaded completed reference (PS-W vs AS-W, 14 Nov); display-only, never provider settlement. */
export const PSWASW14_OWNER = {
  id: "b14a5d3e-7c21-4f86-9e0b-14d0a5f2c614",
  user: "User786",
  code: "88BM4",
  winning: 270000,
  total: 270049,
  spots: 148694,
  prize: "₹59.58 Lakhs",
};
export const PSWASW14_OWNER_TIERS: GrowthTier[] = [
  { from: 1, to: 1, amount: 1007680, wasAmount: 600000 },
  ...(
    [
      [2, 2, 270000],
      [3, 3, 120000],
      [4, 4, 60000],
      [5, 5, 30000],
      [22, 28, 800],
      [29, 36, 500],
      [37, 45, 400],
      [46, 55, 300],
      [56, 105, 200],
      [106, 206, 100],
      [207, 18001, 60],
    ] as const
  ).map(([from, to, amount]) => ({ from, to, amount })),
  { from: 18002, to: 85281, amount: 49, wasTo: 52001 },
];
// Prize bands 6–21 were not in the screenshot and stay unavailable rather than invented.
/** Owner's other team in this contest: ₹49 band (ranks 18,002–85,281); roster never shown. */
const PSWASW14_OWNER_EXTRAS = [{ team: "T1", rank: 24500, points: 620, payout: 49 }];
const rows: [string, string, string, number, number, number][] = [
  ["Hanuman ji karo Kalyan", "V0HQS", "T1", 1197, 1, 1007680],
  [PSWASW14_OWNER.user, PSWASW14_OWNER.code, "T2", 1162.5, 2, 270000],
  ["User518946", "YH4AG", "T3", 1160.5, 3, 120000],
  ["User159687kL", "B78G5", "T2", 1158, 4, 60000],
  ["User836199Wf", "V41ZF", "T3", 1157, 5, 30000],
  ["User199510cU", "8F6MH", "T4", 1154, 6, 17500],
  ["User505408Lm", "6E44B", "T3", 1154, 6, 17500],
  ["User989044", "92XD3", "T2", 1153, 8, 10000],
];
/** Owner now holds the rank-2 T2 row; rank 1 is a screenshot competitor. */
const OWNER_ROW = 1;
export function pswasw14OwnerEntries(ownerId: string): ContestEntry[] {
  return rows.map(([user, code, team], i) => ({
    id: `owner-pswasw14-rank-${i}`,
    user,
    code,
    team,
    ...(i === OWNER_ROW ? { userId: ownerId } : {}),
    players: [],
    captain: "",
    viceCaptain: "",
  })).concat(
    PSWASW14_OWNER_EXTRAS.map((x) => ({
      id: `owner-pswasw14-${x.team.toLowerCase()}`,
      user: PSWASW14_OWNER.user,
      code: PSWASW14_OWNER.code,
      team: x.team,
      userId: ownerId,
      players: [],
      captain: "",
      viceCaptain: "",
    })),
  );
}
export function pswasw14OwnerResults(): ContestResult[] {
  return rows
    .map(([, , , points, rank, payout], i) => ({
      entryId: `owner-pswasw14-rank-${i}`,
      points,
      rank,
      payout,
    }))
    .concat(
      PSWASW14_OWNER_EXTRAS.map((x) => ({
        entryId: `owner-pswasw14-${x.team.toLowerCase()}`,
        points: x.points,
        rank: x.rank,
        payout: x.payout,
      })),
    );
}
// Effective screenshot points (C 2×, VC 1.5×). Side 0 = PS-W (light chips), 1 = AS-W.
const roster: [string, PlayerRole, 0 | 1, number, boolean, string?][] = [
  ["M Hinkley", "WK", 0, 71, true],
  ["L Wolvaardt", "BAT", 1, 165, true, wolvaardt.url],
  ["de Brougher", "BAT", 1, 95, true],
  ["M Bouchier", "BAT", 1, 37, false, bouchier.url],
  ["S Devine", "AR", 0, 55.5, false, devine.url],
  ["T McGrath", "AR", 1, 39, false, mcgrath.url],
  ["M Penna", "AR", 1, 102, true],
  ["F Sana", "AR", 0, 63, true, sana.url],
  ["A Mushangwe", "BOWL", 1, 404, true],
  ["A King", "BOWL", 0, 67, true, king.url],
  ["C Ainsworth", "BOWL", 0, 64, true],
];
const C = 8,
  VC = 4;
export function pswasw14OwnerTeam(contestId: string, entry: ContestEntry, sides: [string, string]) {
  if (contestId !== PSWASW14_OWNER.id || entry.id !== `owner-pswasw14-rank-${OWNER_ROW}`) return null;
  const players = roster.map(([name, role, side, , , image], i) => ({
    id: `pswasw14-t2-p${i}`,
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
    codes: ["PS-W", "AS-W"] as [string, string],
  };
}
