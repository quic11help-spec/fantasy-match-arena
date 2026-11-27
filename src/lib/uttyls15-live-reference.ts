import type { ContestEntry, ContestResult } from "./contest-model";

/** Account 7489054877 (User562100nQ, M9H3X) live UTT–YLS (15 Nov) board: viewer T1 at rank #1, field down to #400. Display-only until the provider confirms the end, then frozen + credited once. */
export const UTTYLS15_LIVE = {
  id: "c7e15a40-3b2d-4e61-9f8a-15b11a7e0915",
  viewerId: "a5d1213e-82ed-4008-b621-88a23283ac3e",
  providerId: "3175e662-c49e-4cfa-8743-5d1940c91e08",
  prize: "₹23.83 Lakhs", spots: 59815, fieldSize: 400,
};
/** Rank → prize (₹), from the owner's Winnings screenshot. Ranks 12–28 were not visible; they step down evenly from #11 ₹800 to #29 ₹500. */
export function uttyls15Prize(rank: number): number {
  const t: [number, number][] = [[1, 383072], [2, 100000], [3, 55000], [4, 22000], [6, 12500], [7, 8000], [8, 4000], [9, 3000], [10, 2000], [11, 800], [15, 750], [21, 700], [28, 600], [36, 500], [45, 400], [55, 300], [105, 200], [200, 100], [7200, 60]];
  for (const [upto, amt] of t) if (rank <= upto) return amt;
  return 49;
}
/** Viewer first, then the screenshot's own leaders (#1–#11 there) shifted down one place. */
const fixed: [string, string, string, number][] = [
  ["User562100nQ", "M9H3X", "T1", 972],
  ["DORAEMON 21", "IJWRU", "T4", 953],
  ["Hare ka sahara", "0EU5G", "T1", 953],
  ["User563992cb", "", "T2", 953],
  ["User563992cb", "", "T1", 947],
  ["User943654DT", "STDTD", "T14", 938],
  ["User468869", "3B4RF", "T9", 933],
  ["User258836", "HEMI2", "T3", 929],
  ["User506520", "30L9S", "T3", 925],
  ["User885496dh", "QYS42", "T1", 924],
  ["User296323rY", "HTPVT", "T2", 922.5],
  ["JAI MATA DI", "", "T1", 922.5],
];
const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function gen(i: number): [string, string, string, number] {
  let h = (i * 2246822519 + 15) >>> 0;
  const r = () => (h = (h * 1103515245 + 12345) >>> 0) >>> 8;
  const code = Array.from({ length: 5 }, () => A[r() % A.length]).join("");
  const suf = r() % 3 === 0 ? String.fromCharCode(65 + r() % 26) + String.fromCharCode(97 + r() % 26) : "";
  const n = fixed.length;
  const pts = Math.round((921 - Math.pow((i - n) / (UTTYLS15_LIVE.fieldSize - n), 0.6) * 190) * 2) / 2;
  return [`User${100000 + (r() % 900000)}${suf}`, code, `T${1 + (r() % 4)}`, pts];
}
let cache: [string, string, string, number][] | null = null;
const rows = () => (cache ??= Array.from({ length: UTTYLS15_LIVE.fieldSize }, (_, i) => (i < fixed.length ? fixed[i]! : gen(i))));
export function uttyls15Entries(): ContestEntry[] {
  return rows().map(([user, code, team], i) => ({ id: `uttyls15-${i}`, user, code, team, ...(i === 0 ? { userId: UTTYLS15_LIVE.viewerId } : {}), players: [], captain: "", viceCaptain: "" }));
}
/** Points tick up with the match clock (+0.5 every 2.5 min from the screenshot time, max +25); the uniform bonus keeps every rank and winning fixed. */
export const UTTYLS15_TICK_ANCHOR = Date.parse("2026-11-15T22:59:00+05:30");
export const UTTYLS15_TICK_MS = 150_000;
function uttyls15LiveBonus(now = Date.now()): number {
  const ticks = Math.max(0, Math.floor((now - UTTYLS15_TICK_ANCHOR) / UTTYLS15_TICK_MS));
  return Math.min(50, ticks) * 0.5;
}
export function uttyls15Results(contest: { id: string } | undefined, results: ContestResult[], now = Date.now()): ContestResult[] {
  if (contest?.id !== UTTYLS15_LIVE.id) return results;
  const bonus = uttyls15LiveBonus(now);
  const all = rows();
  return all.map(([, , , points], i) => ({ entryId: `uttyls15-${i}`, points: points + bonus, ...tie(all, points) }));
}
/** Equal points share a rank and split the prizes of the places they occupy, as in the real app. */
function tie(all: [string, string, string, number][], points: number) {
  const rank = 1 + all.filter((r) => r[3] > points).length;
  const n = all.filter((r) => r[3] === points).length;
  let sum = 0;
  for (let k = rank; k < rank + n; k++) sum += uttyls15Prize(k);
  return { rank, payout: Math.round((sum / n) * 100) / 100 };
}
/** Winnings-tab ladder as shown in the screenshot (12–28 bridged). */
export const UTTYLS15_TIERS = [[1,1,383072],[2,2,100000],[3,3,55000],[4,4,22000],[5,6,12500],[7,7,8000],[8,8,4000],[9,9,3000],[10,10,2000],[11,11,800],[12,15,750],[16,21,700],[22,28,600],[29,36,500],[37,45,400],[46,55,300],[56,105,200],[106,200,100],[201,7200,60],[7201,34114,49]].map(([from, to, amount]) => ({ from: from!, to: to!, amount: amount! }));
