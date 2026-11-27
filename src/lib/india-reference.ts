import type { ContestEntry, ContestResult } from "./contest-model";

/** Private screenshot fixture only: never a provider snapshot or calculated settlement. */
export const INDIA_REFERENCE = {
  id: "c9fb073d-76b4-4758-b79c-1e4f766c0101",
  ownerId: "1a6dc5f3-4f39-49d4-9062-40753f2014b0",
  balance: 3494018, // first prize 3493920 + T2 49 + T1 49
  firstPrize: 3493920,
  prize: "₹2.01 Crores",
  spots: 512908,
  match: {
    id: "india-nz-screenshot-test", day: "1 Nov", start: 1793538250000, format: "T20",
    league: "India vs New Zealand", time: "Completed",
    a: { code: "NZ", name: "New Zealand", flag: "NZ" },
    b: { code: "IND", name: "India", flag: "IN" },
    score: { a: "195-3 (18.0)", b: "191-8 (20.0)" },
    status: "NZ beat IND by 7 wickets", footer: "NZ beat IND by 7 wickets",
    privateScreenshotTest: true,
  },
};

const rows: [string, string, string, number | null, number | null, number | null][] = [
  ["Devat 9", "H1CS7", "T3", 1390.5, 1, 3493920],
  ["Devat 9", "H1CS7", "T2", 1018.5, 112486, 49],
  ["Devat 9", "H1CS7", "T1", 962, 203117, 49],
  ["User785057", "GXQUL", "T1", 1358.5, 2, 530000],
  ["User613451Bj", "X568N", "T2", 1354, 3, 250000],
  ["User335452ZW", "6YL00", "T1", 1345.5, 4, 150000],
  ["User795123zT", "YVM6Y", "T1", 1343.5, 5, 100000],
  ["User412113", "32WGL", "T4", 1338.5, 7, 80000],
  ["User229095", "", "T1", 1337, 8, 70000],
  ["Param237178", "BATG2", "T2", 1336.5, 9, 60000],
  ["SARBAJOY", "1FTYN", "T15", 1327.5, 11, 40000],
  ["User229095", "", "T2", 1315.5, 15, 10000],
  ["Jai mata rani 777", "OR08C", "T1", 1314.5, 17, 8000],
  ["User891281jR", "N0IVR", "T1", 1313.5, 18, 8000],
  ["777777", "DJPNZ", "T1", 1313.5, 18, 8000],
  ["User786124", "4JB4O", "T3", 1313.5, 18, 8000],
];

export function indiaReferenceEntries(): ContestEntry[] {
  return rows.map(([user, code, team], i) => ({
    id: `india-reference-${i}`, user, code, team,
    ...(i < 3 ? { userId: INDIA_REFERENCE.ownerId } : {}),
    players: [], captain: "", viceCaptain: "",
  }));
}
export function indiaReferenceResults(): ContestResult[] {
  return rows.map(([, , , points, rank, payout], i) => ({ entryId: `india-reference-${i}`, points, rank, payout }));
}