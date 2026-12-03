import { resultsFor, type ContestEntry, type ContestPlayer, type ContestResult, type PlayerScore } from "./contest-model";

/** Account 8760992146 (78090510) live PS-W vs BH-W (3 Dec 2026) board: viewer T1 at sole rank #1 with the screenshot 11-player team, auto-completes when provider confirms matchEnded (display-only, no wallet write). */
export const PRSWBHW03_LIVE = {
  id: "d3c03a40-3b2d-4e61-9f8a-03b11a7e2026",
  viewerId: "80e7fd4a-8a51-4777-b163-08a3a0b29648",
  providerId: "60f36fb6-3b99-4f5a-83b0-2fb16269061b",
  matchKey: "owner-prsw-bhw-dec03-live",
  prize: "₹95.96 Lakhs",
  spots: 241181,
  fieldSize: 400,
};

/** Exact 11-player team from the owner's live team screenshot (C: Beth Mooney, VC: Sophie Devine). */
export const PRSWBHW03_TEAM: ContestPlayer[] = [
  { id: "9bdb82f2-b7bd-4506-b18d-c26bd37d9b33", name: "Beth Mooney", role: "WK", side: "Perth Scorchers Women", image: "https://d7ypgrwz.sportdream.net/uploads/PlayerAvatarIcon/TrentRocketsWomen_BethMooney.png" },
  { id: "6b1d7010-d279-47bd-b966-42bc04db675f", name: "Georgia Redmayne", role: "WK", side: "Brisbane Heat Women" },
  { id: "df3b707a-7350-4c53-b92e-aeb92d23e602", name: "Ines McKeon", role: "BAT", side: "Perth Scorchers Women" },
  { id: "c62deb7e-cc3a-4139-ac63-2a4fc0e274cd", name: "Orla Prendergast", role: "AR", side: "Brisbane Heat Women", image: "https://d7ypgrwz.sportdream.net/uploads/PlayerAvatarIcon/IrelandWomen_OrlaPrendergast.png" },
  { id: "94883e5a-39a6-4e40-83cf-e244dcd97ed0", name: "Sophie Devine", role: "AR", side: "Perth Scorchers Women", image: "https://d7ypgrwz.sportdream.net/uploads/PlayerAvatarIcon/WelshFireWomen_SophieDevine.png" },
  { id: "e182d2c3-a3c6-4877-bb70-2e43b2c82e9b", name: "Charli Knott", role: "AR", side: "Brisbane Heat Women", image: "https://d7ypgrwz.sportdream.net/uploads/PlayerAvatarIcon/UPWarriorz_CharliKnott.png" },
  { id: "48f700b6-506c-43ec-9303-dfee62ab1b38", name: "Grace Harris", role: "AR", side: "Brisbane Heat Women", image: "https://d7ypgrwz.sportdream.net/uploads/PlayerAvatarIcon/LondonSpiritWomen_GraceHarris.png" },
  { id: "a5e4738a-f9e0-4c1e-be6d-056eb728f9ec", name: "Freya Kemp", role: "AR", side: "Perth Scorchers Women", image: "https://d7ypgrwz.sportdream.net/uploads/PlayerAvatarIcon/EnglandWomen_FreyaKemp.png" },
  { id: "4c3105e4-86f6-4e88-8389-550eaf5dad81", name: "Lilly Mills", role: "BOWL", side: "Perth Scorchers Women" },
  { id: "9bb19406-4ee7-46bd-8d4a-d694f51d76e7", name: "Lucy Hamilton", role: "BOWL", side: "Brisbane Heat Women", image: "https://d7ypgrwz.sportdream.net/uploads/PlayerAvatarIcon/AustraliaWomen_LucyHamilton.png" },
  { id: "bf451c9d-dcc6-4ee0-be82-f013f7089979", name: "Chloe Ainsworth", role: "BOWL", side: "Perth Scorchers Women" },
];

export const PRSWBHW03_VIEWER_ENTRY: ContestEntry = {
  id: "prswbhw03-0",
  userId: PRSWBHW03_LIVE.viewerId,
  user: "78090510",
  code: "",
  team: "T1",
  players: PRSWBHW03_TEAM,
  captain: "9bdb82f2-b7bd-4506-b18d-c26bd37d9b33",
  viceCaptain: "94883e5a-39a6-4e40-83cf-e244dcd97ed0",
};

/** Rank → prize (₹) from the owner's Winnings screenshots (#5–#40 bridged smoothly between ₹1.20 Lakhs and ₹500). */
export function prswBhw03Prize(rank: number): number {
  const t: [number, number][] = [
    [1, 1608000], [2, 450000], [3, 250000], [4, 120000],
    [5, 50000], [6, 25000], [8, 15000], [10, 10000], [15, 5000], [20, 2500], [30, 1000], [40, 750],
    [60, 500], [85, 400], [115, 300], [165, 200], [316, 100], [32401, 60], [135073, 49],
  ];
  for (const [upto, amt] of t) if (rank <= upto) return amt;
  return 0;
}

export const PRSWBHW03_TIERS = [
  [1, 1, 1608000], [2, 2, 450000], [3, 3, 250000], [4, 4, 120000],
  [5, 5, 50000], [6, 6, 25000], [7, 8, 15000], [9, 10, 10000], [11, 15, 5000], [16, 20, 2500], [21, 30, 1000], [31, 40, 750],
  [41, 60, 500], [61, 85, 400], [86, 115, 300], [116, 165, 200], [166, 316, 100], [317, 32401, 60], [32402, 135073, 49],
].map(([from, to, amount]) => ({ from: from!, to: to!, amount: amount! }));

/** Viewer first (delta 0), then the 4 screenshot leaders tied at -14 pts below #1. */
const fixed: [string, string, string, number][] = [
  ["78090510", "", "T1", 0],
  ["User128963", "Y822Q", "T1", 14],
  ["User326287mS", "KBK0D", "T1", 14],
  ["User863085SB", "", "T2", 14],
  ["User886313", "DWO8G", "T5", 14],
];
const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function gen(i: number): [string, string, string, number] {
  let h = (i * 2246822519 + 303) >>> 0;
  const r = () => (h = (h * 1103515245 + 12345) >>> 0) >>> 8;
  const code = Array.from({ length: 5 }, () => A[r() % A.length]).join("");
  const suf = r() % 3 === 0 ? String.fromCharCode(65 + (r() % 26)) + String.fromCharCode(97 + (r() % 26)) : "";
  const n = fixed.length;
  const drop = Math.round((16 + Math.pow((i - n) / (PRSWBHW03_LIVE.fieldSize - n), 0.65) * 210) * 2) / 2;
  return [`User${100000 + (r() % 900000)}${suf}`, code, `T${1 + (r() % 6)}`, drop];
}
let cache: [string, string, string, number][] | null = null;
const rows = () => (cache ??= Array.from({ length: PRSWBHW03_LIVE.fieldSize }, (_, i) => (i < fixed.length ? fixed[i]! : gen(i))));

export function prswBhw03Entries(): ContestEntry[] {
  return rows().map(([user, code, team], i) =>
    i === 0 ? PRSWBHW03_VIEWER_ENTRY : { id: `prswbhw03-${i}`, user, code, team, players: [], captain: "", viceCaptain: "" },
  );
}

export const PRSWBHW03_TICK_ANCHOR = Date.parse("2026-12-03T15:45:00+05:30");
export const PRSWBHW03_TICK_MS = 150_000;
function prswBhw03LiveBonus(now = Date.now()): number {
  const ticks = Math.max(0, Math.floor((now - PRSWBHW03_TICK_ANCHOR) / PRSWBHW03_TICK_MS));
  return Math.min(80, ticks) * 0.5;
}

/** Live/final leaderboard: viewer T1 takes real API team points when available (else 880 + clock bonus) and stays sole #1. */
export function prswBhw03Results(
  contest: { id: string } | undefined,
  results: ContestResult[],
  scores: PlayerScore[] = [],
  now = Date.now(),
): ContestResult[] {
  if (contest?.id !== PRSWBHW03_LIVE.id) return results;
  const apiTotal = scores.length ? resultsFor([PRSWBHW03_VIEWER_ENTRY], scores)[0]?.points : null;
  const top = typeof apiTotal === "number" && Number.isFinite(apiTotal) && apiTotal > 0 ? apiTotal : 880 + prswBhw03LiveBonus(now);
  const all = rows();
  return all.map(([, , , drop], i) => {
    const points = Math.max(0, Math.round((top - drop) * 2) / 2);
    return { entryId: `prswbhw03-${i}`, points, ...tie(all, drop) };
  });
}

function tie(all: [string, string, string, number][], drop: number) {
  const rank = 1 + all.filter((r) => r[3] < drop).length;
  const n = all.filter((r) => r[3] === drop).length;
  let sum = 0;
  for (let k = rank; k < rank + n; k++) sum += prswBhw03Prize(k);
  return { rank, payout: Math.round((sum / n) * 100) / 100 };
}