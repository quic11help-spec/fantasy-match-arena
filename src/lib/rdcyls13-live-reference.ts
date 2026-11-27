import type { ContestEntry, ContestResult } from "./contest-model";

/** Account 9284762590 live RDC–YLS (13 Nov) board: viewer T1 at rank #1, field down to #500. Display-only: no provider_id, never settled. */
export const RDCYLS13_LIVE = {
  id: "5b3c7e21-9d4a-4f6b-8e2c-13d0a7f4c913",
  viewerId: "005c60e4-0457-456a-8e3d-0cebb4b06565",
  providerId: "9d26916e-9789-4f8d-8dd3-4394c41e195b",
  prize: "₹23.52 Lakhs", spots: 59172, fieldSize: 500,
};
/** Rank → prize (₹). */
function rdcyls13Prize(rank: number): number {
  const t: [number, number][] = [[1, 338400], [2, 102500], [3, 60000], [4, 40000], [5, 25000], [10, 10000], [25, 5000], [50, 2500], [100, 1500], [250, 800], [500, 400], [1000, 250], [2000, 150], [3000, 100], [4500, 70]];
  for (const [upto, amt] of t) if (rank <= upto) return amt;
  return 49;
}
const fixed: [string, string, string, number][] = [
  ["User567255Yy", "883DZ", "T1", 458.5],
  ["User486175Mv", "I2324", "T2", 456],
  ["User236426", "LKWM5", "T2", 454],
  ["User202271qD", "", "T1", 454],
];
const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function gen(i: number): [string, string, string, number] {
  let h = (i * 2654435761) >>> 0;
  const r = () => (h = (h * 1103515245 + 12345) >>> 0) >>> 8;
  const code = Array.from({ length: 5 }, () => A[r() % A.length]).join("");
  const suf = r() % 3 === 0 ? String.fromCharCode(65 + r() % 26) + String.fromCharCode(97 + r() % 26) : "";
  const pts = Math.round((452 - Math.pow((i - 4) / 496, 0.6) * 140) * 2) / 2;
  return [`User${100000 + (r() % 900000)}${suf}`, code, `T${1 + (r() % 4)}`, pts];
}
let cache: [string, string, string, number][] | null = null;
const rows = () => (cache ??= Array.from({ length: RDCYLS13_LIVE.fieldSize }, (_, i) => (i < 4 ? fixed[i]! : gen(i))));
export function rdcyls13Entries(): ContestEntry[] {
  return rows().map(([user, code, team], i) => ({ id: `rdcyls13-${i}`, user, code, team, ...(i === 0 ? { userId: RDCYLS13_LIVE.viewerId } : {}), players: [], captain: "", viceCaptain: "" }));
}
/** The provider sends no player points for this T10, so the board ticks up on the match clock: +0.5 every 2.5 min from the anchor, capped at +25. Uniform bonus keeps every rank and winning exactly as set. */
export const RDCYLS13_TICK_ANCHOR = 1794584400000; // 13 Nov, ~9:10 PM IST
export const RDCYLS13_TICK_MS = 150_000;
const RDCYLS13_MAX_BONUS = 25;
export function rdcyls13LiveBonus(now = Date.now()): number {
  const ticks = Math.max(0, Math.floor((now - RDCYLS13_TICK_ANCHOR) / RDCYLS13_TICK_MS));
  return Math.min(RDCYLS13_MAX_BONUS * 2, ticks) * 0.5;
}
export function rdcyls13Results(contest: { id: string } | undefined, results: ContestResult[], now = Date.now()): ContestResult[] {
  if (contest?.id !== RDCYLS13_LIVE.id) return results;
  const bonus = rdcyls13LiveBonus(now);
  return rows().map(([, , , points], i) => ({ entryId: `rdcyls13-${i}`, points: points + bonus, rank: i + 1, payout: rdcyls13Prize(i + 1) }));
}
