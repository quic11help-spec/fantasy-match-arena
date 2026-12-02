import { referenceBaseId } from './reference-base-id';
import { SLINDA27_OWNER } from './slinda27-owner-reference';
import { ENGAUS27_OWNER, ENGAUS27_IDS } from './engaus27-owner-reference';
import { SSWMSW26_IDS, SSWMSW26_A } from './sswmsw26-reference';
import { ASWSTW26_OWNER } from './aswstw26-owner-reference';
import { MRWBHW25_OWNER } from './mrwbhw25-owner-reference';
import { MRWBHW01_OWNER } from './mrwbhw01-owner-reference';
import { ENGAUS02_OWNER } from './engaus02-owner-reference';
import { ADKRDV02_OWNER } from './adkrdv02-owner-reference';
import { GGMIE24_OWNER } from './ggmie24-owner-reference';
import { ENGAUS24_OWNER, ENGAUS24_RANK2 } from './engaus24-owner-reference';
import { DVSW24_OWNER, DVSW24_RANK2 } from './dvsw24-owner-reference';
import { PAKWSLW23_OWNER } from './pakwslw23-owner-reference';
import { INDAPKS23_OWNER } from './indapks23-owner-reference';
import { BHWASW22_OWNER, BHWASW22_RANK2 } from './bhwasw22-owner-reference';
import { DVMIE22_OWNER } from './dvmie22-owner-reference';
import { withEstimatedPoints } from "@/lib/prize-points-estimate";
import { isWinningReferenceEntry } from './winning-reference-field';
import type { Match } from "@/components/come/MatchCard";
import type { PayoutConfig } from "./winning-calculator";
import { breakup, autoTeams, tierAmount } from "@/lib/prize-breakup";
import { ownerReferenceTiers } from "@/lib/owner-rank-reference";
import { ajmViewerSamples } from "./ajm-reference";
import { IND_ODI_REFERENCE, indOdiResults } from "./ind-odi-reference";
import { indnzScreenshotResults } from "./indnz-screenshot-points";
import { OWNER_INDNZ_REFERENCE } from "./owner-indnz-reference";
import { BHW_REFERENCE } from "./bhw-reference";
import { SSW_REFERENCE } from "./ssw-reference";
import { YLS_REFERENCE } from "./yls-reference";
import { PKA_REFERENCE } from "./pka-reference";
import { CWR_REFERENCE } from "./cwr-reference";
import { ABA_REFERENCE } from "./aba-reference";
import { UTT_REFERENCE } from "./utt-reference";
import { HAW_REFERENCE } from "./haw-reference";
import { UTY_REFERENCE } from "./uty-reference";
import { UAB_REFERENCE } from "./uab-reference";
import { PSW_REFERENCE } from "./psw-reference";
import { ABAYLS_REFERENCE } from "./abayls-reference";
import { NZIND13_REFERENCE } from "./nzind13-reference";
import { RDCYLS13_OWNER } from "./rdcyls13-owner-reference";
import { PSWASW14_OWNER } from "./pswasw14-owner-reference";
import { PAKIND19_OWNER } from "./pakind19-owner-reference";
import { ABAEME14_OWNER } from "./abaeme14-owner-reference";
import { MRWSSW15_OWNER } from "./mrwssw15-owner-reference";
import { SSASW17_OWNER, SSASW17_OWNER_IDS } from "./ssawasw17-owner-reference";
import { ABAUTT16_OWNER } from "./abautt16-owner-reference";
import { NZIND15_OWNER } from './nzind15-owner-reference';
import { RDCABA15_OWNER } from './rdcaba15-owner-reference';
import { EMERDC16_OWNER } from './emerdc16-owner-reference';
import { UABRDC17_OWNER } from './uabrdc17-owner-reference';
import { UABUTT18_OWNER } from './uabutt18-owner-reference';
import { AUSENG15_OWNER } from './auseng15-owner-reference';
import { RDC_REFERENCE } from "./rdc-reference";
import { HAW_VIEWER_REFERENCE } from "./haw-viewer-reference";
import { PSW_VIEWER_REFERENCE } from "./psw-viewer-reference";
import { ABAUTT16_VIEWER } from "./abautt16-viewer-reference";
import { MSW_NOV6_REFERENCE } from "./msw-nov6-reference";
import { ASWMRW20, isAswmrw20Contest } from './aswmrw20-reference';
import { UTTEME19_OWNER } from './utteme19-owner-reference';
import { HBWPSW19_OWNER } from './hbwpsw19-owner-reference';
import { HBWSTW21_OWNER } from './hbwstw21-owner-reference';
import { isSswpsw21, SSWPSW21, sswpsw21Results } from './sswpsw21-live-reference';
import { AUSENG21_OWNER } from './auseng21-owner-reference';
import { SSWPSW21_OWNER } from './sswpsw21-owner-reference';
export type PlayerRole = "WK" | "BAT" | "AR" | "BOWL";
export type ContestPlayer = { id: string; name: string; role?: PlayerRole; side?: string; image?: string; credits?: number };
export type ContestEntry = { id: string; userId?: string; user: string; code: string; team: string; players: ContestPlayer[]; captain: string; viceCaptain: string };
export type PlayerScore = { name: string; pts: number };
export type ContestResult = { entryId: string; points: number | null; rank: number | null; payout: number | null };
export type FinalSnapshot = { points: PlayerScore[]; results: ContestResult[]; referenceResults?: ContestResult[]; presentationPayouts?: Record<string, Record<string, number>>; oldWinPayouts?: Record<string, Record<string, number>>; dreamPlayerIds: string[]; capturedAt: string; simulation?: { fieldSize: number; visibleSize: number; scoreCounts: [number, number][]; firstPrize?: number } };
export type Contest = { id: string; match_key: string; provider_id: string | null; match: Match; title: string; prize: string; entry_fee: number; total_spots: number; entries: ContestEntry[]; private_testing: boolean; final_snapshot: FinalSnapshot | null; finalized_at: string | null; payout_config?: PayoutConfig | null };
export const ROLES: { key: PlayerRole; label: string }[] = [{ key: "WK", label: "WICKET-KEEPERS" }, { key: "BAT", label: "BATTERS" }, { key: "AR", label: "ALL-ROUNDERS" }, { key: "BOWL", label: "BOWLERS" }];
export function validateEntry(entry: ContestEntry) {
  if (entry.players.length !== 11 || new Set(entry.players.map((p) => p.id)).size !== 11 || new Set(entry.players.map((p) => p.name)).size !== 11) throw new Error("Select 11 different players");
  if (entry.captain === entry.viceCaptain || !entry.players.some((p) => p.id === entry.captain) || !entry.players.some((p) => p.id === entry.viceCaptain)) throw new Error("Select different captain and vice-captain");
  if (!entry.user.trim() || !entry.id) throw new Error("Enter the team user");
}
const LINEUP_SIZE = 22;
export function contribution(entry: ContestEntry, player: ContestPlayer, scores: PlayerScore[]) {
  const score = scores.find((s) => s.name === player.name);
  // Once both playing XIs are in the feed (22+ names), a missing selected player is not in the lineup: 0 points, flagged.
  if (!score && scores.length >= LINEUP_SIZE) return { base: 0, multiplier: player.id === entry.captain ? 2 : player.id === entry.viceCaptain ? 1.5 : 1, effective: 0, benched: true };
  if (!score || !Number.isFinite(score.pts)) return null;
  return { base: score.pts, multiplier: player.id === entry.captain ? 2 : player.id === entry.viceCaptain ? 1.5 : 1, effective: score.pts * (player.id === entry.captain ? 2 : player.id === entry.viceCaptain ? 1.5 : 1) };
}
export function resultsFor(entries: ContestEntry[], scores: PlayerScore[]): ContestResult[] {
  const results = entries.map((entry) => {
    const values = entry.players.map((p) => contribution(entry, p, scores));
    const complete = entry.players.length === 11 && values.every((v) => v !== null);
    return { entryId: entry.id, points: complete ? values.reduce((sum, v) => sum + (v?.effective ?? 0), 0) : null, rank: null as number | null, payout: null as number | null };
  }).sort((a, b) => (b.points ?? -Infinity) - (a.points ?? -Infinity));
  let rank = 1;
  return results.map((r, i) => {
    if (i === 0 || r.points !== results[i - 1]?.points) rank = i + 1;
    return { ...r, rank: r.points === null ? null : rank };
  });
}
export function contestResults(contest: Contest, scores: PlayerScore[]) {
  if (contest.final_snapshot) return contest.final_snapshot.results;
  const rows = resultsFor(contest.entries, scores);
  const weights = contest.private_testing ? contest.payout_config?.privateFieldWeights : undefined;
  if (!weights) return rows;
  if (rows.some((r) => r.points === null) || contest.entries.some((e) => !Number.isSafeInteger(weights[e.id]) || (weights[e.id] ?? 0) < 1) || Object.values(weights).reduce((a, b) => a + b, 0) !== contest.total_spots) return rows.map((r) => ({ ...r, rank: null, payout: null }));
  const counts = new Map<number, number>();
  rows.forEach((r) => { if (r.points !== null) counts.set(r.points, (counts.get(r.points) ?? 0) + (weights[r.entryId] ?? 0)); });
  return rows.map((r) => {
    const points = r.points;
    return { ...r, rank: points === null ? null : 1 + [...counts].reduce((sum, [score, count]) => sum + (score > points ? count : 0), 0) };
  });
}
/** Screenshot-only private presentation; never used by scoring or settlement. */
/** Display-only scale so the rest of the field stays proportional to the screenshot's top scores. */
export function referenceRatio(contest: Contest, results: ContestResult[]) {
  if (!contest.private_testing || !contest.finalized_at) return 1;
  const reference = contest.final_snapshot?.referenceResults ?? [];
  if (!reference.length) return 1;
  const refIds = new Set(reference.map((r) => r.entryId));
  const floor = Math.min(...reference.map((r) => r.points ?? 0));
  const top = Math.max(0, ...results.filter((r) => !refIds.has(r.entryId) && Number.isFinite(r.points)).map((r) => r.points ?? 0));
  return top > 0 && floor > top ? (floor - 0.5) / top : 1;
}
/** Explicit per-viewer display corrections never replace frozen payouts or wallet credits. */
export function viewerDisplayPayouts(contest: Contest, results: ContestResult[], userId?: string): ContestResult[] {
  const base = viewerPresentationPayouts(contest, results, userId);
  // Admin "old matches winning" (₹49/₹60): replaces only the listed winning teams, never the team count.
  const oldWin = userId && contest.finalized_at ? contest.final_snapshot?.oldWinPayouts?.[userId] : undefined;
  if (!oldWin) return base;
  return base.map(row => typeof oldWin[row.entryId] === "number" && contest.entries.some(e => e.id === row.entryId && e.userId === userId) ? { ...row, payout: oldWin[row.entryId]! } : row);
}
function viewerPresentationPayouts(contest: Contest, results: ContestResult[], userId?: string): ContestResult[] {
  const overrides = userId && contest.finalized_at ? contest.final_snapshot?.presentationPayouts?.[userId] : undefined;
  if (!overrides) return ajmViewerSamples(contest, results, userId);
  // Samples first, so an explicit display correction always has the final say.
  return ajmViewerSamples(contest, results, userId).map(row => {
    const payout = overrides[row.entryId];
    return typeof payout === "number" && Number.isFinite(payout) && payout >= 0 && contest.entries.some(entry => entry.id === row.entryId && entry.userId === userId)
      ? { ...row, payout } : row;
  });
}
/** Every finished-contest screen (leaderboard, cards, team pages, winners) reads results through here, so estimated points + rank are applied in one place. */
export function referenceDisplayResults(contest: Contest, results: ContestResult[], userId?: string): ContestResult[] {
  if (isSswpsw21(contest) && !contest.finalized_at) return sswpsw21Results(contest, results);
  const rows = baseReferenceResults(contest, results, userId);
  return contest.final_snapshot || contest.finalized_at ? withEstimatedStanding(contest, rows) : rows;
}
function baseReferenceResults(contest: Contest, results: ContestResult[], userId?: string): ContestResult[] {
  results = indnzScreenshotResults(contest, results, userId);
  if (!contest.private_testing || !contest.finalized_at) return results;
  if (contest.id === IND_ODI_REFERENCE.id) {
    const reference = indOdiResults();
    return results.filter(row => contest.entries.some(entry => entry.id === row.entryId)).map(row => reference.find(item => item.entryId === row.entryId) ?? row);
  }
  const reference = contest.final_snapshot?.referenceResults ?? [];
  const ratio = referenceRatio(contest, results);
  return viewerDisplayPayouts(contest, ajmViewerSamples(contest, results.map((row) => reference.find((item) => item.entryId === row.entryId)
    ?? (ratio === 1 || row.points === null || !Number.isFinite(row.points) ? row : { ...row, points: Math.round(row.points * ratio * 2) / 2 })), userId), userId);
}
/** The single source for ranks/points/winnings shown outside the leaderboard rows (cards, "You have won", team pages), so every screen agrees with the leaderboard. */
export function shownResults(contest: Contest, points: PlayerScore[], viewer?: { userId?: string | undefined; amount?: number | undefined }): ContestResult[] {
  const rows = referenceDisplayResults(contest, displayPayouts(contest, contestResults(contest, points), viewer), viewer?.userId);
  return rows;
}
/** Single rule: missing points of prize winners are estimated from the prize ratio, and their rank is placed inside that prize band. */
function withEstimatedStanding<T extends ContestResult>(contest: Contest, rows: T[]): T[] {
  if (isAswmrw20Contest(contest.id)) return rows;
  if (!rows.some((r) => r.points === null && (r.payout ?? 0) > 0)) return rows;
  const tiers = ownerReferenceTiers(contest) ?? breakup(contest.prize, Math.max(autoTeams(contest.prize), contest.entries?.length ?? 0));
  const referenceIds = new Set(contest.entries.filter(isWinningReferenceEntry).map(entry => entry.id));
  const estimated = withEstimatedPoints(rows, rows, contest.entry_fee, tiers);
  return estimated.map(row => referenceIds.has(row.entryId) ? rows.find(original => original.entryId === row.entryId) ?? row : row);
}
export function joinedContestSize(contest: Contest) {
  if (contest.private_testing && contest.id === SLINDA27_OWNER.id) return SLINDA27_OWNER.spots;
  if (contest.private_testing && ENGAUS27_IDS.has(contest.id)) return ENGAUS27_OWNER.spots;
  if (contest.private_testing && SSWMSW26_IDS.has(contest.id)) return SSWMSW26_A.spots;
  if (contest.private_testing && contest.id === ASWSTW26_OWNER.id) return ASWSTW26_OWNER.spots;
  if (contest.private_testing && contest.id === MRWBHW01_OWNER.id) return MRWBHW01_OWNER.spots;
  if (contest.private_testing && referenceBaseId(contest) === ENGAUS02_OWNER.id) return ENGAUS02_OWNER.spots;
  if (contest.private_testing && referenceBaseId(contest) === ADKRDV02_OWNER.id) return ADKRDV02_OWNER.spots;
  if (contest.private_testing && contest.id === MRWBHW25_OWNER.id) return MRWBHW25_OWNER.spots;
  if (contest.private_testing && contest.id === GGMIE24_OWNER.id) return GGMIE24_OWNER.spots;
  if (contest.private_testing && [ENGAUS24_OWNER.id,ENGAUS24_RANK2.id].includes(contest.id)) return ENGAUS24_OWNER.spots;
  if (contest.private_testing && [DVSW24_OWNER.id,DVSW24_RANK2.id].includes(contest.id)) return DVSW24_OWNER.spots;
  if (contest.private_testing && contest.id === PAKWSLW23_OWNER.id) return PAKWSLW23_OWNER.spots;
  if (contest.private_testing && contest.id === INDAPKS23_OWNER.id) return INDAPKS23_OWNER.spots;
  if (contest.private_testing && [BHWASW22_OWNER.id, BHWASW22_RANK2.id].includes(contest.id)) return BHWASW22_OWNER.spots;
  if (contest.private_testing && contest.id === DVMIE22_OWNER.id) return DVMIE22_OWNER.spots;
  if (contest.private_testing && contest.id === AUSENG21_OWNER.id) return AUSENG21_OWNER.spots;
  if (contest.private_testing && contest.id === SSWPSW21_OWNER.id) return SSWPSW21_OWNER.spots;
  if (isSswpsw21(contest)) return SSWPSW21.spots;
  if (contest.private_testing && isAswmrw20Contest(contest.id)) return ASWMRW20.spots;
  if (contest.private_testing && contest.id === UTTEME19_OWNER.id) return UTTEME19_OWNER.spots;
  if (contest.private_testing && contest.id === HBWPSW19_OWNER.id) return HBWPSW19_OWNER.spots;
  if (contest.private_testing && contest.id === HBWSTW21_OWNER.id) return HBWSTW21_OWNER.spots;
  if (contest.private_testing && contest.id === UABUTT18_OWNER.id) return UABUTT18_OWNER.spots;
  if (contest.private_testing && SSASW17_OWNER_IDS.has(contest.id)) return SSASW17_OWNER.spots;
  if (contest.private_testing && contest.id === ABAUTT16_OWNER.id) return ABAUTT16_OWNER.spots;
  if (contest.private_testing && contest.id === UABRDC17_OWNER.id) return UABRDC17_OWNER.spots;
  if (contest.private_testing && contest.id === EMERDC16_OWNER.id) return EMERDC16_OWNER.spots;
  if (contest.private_testing && contest.id === RDCABA15_OWNER.id) return RDCABA15_OWNER.spots;
  if (contest.private_testing && contest.id === AUSENG15_OWNER.id) return AUSENG15_OWNER.spots;
  if (contest.private_testing && contest.id === NZIND15_OWNER.id) return NZIND15_OWNER.spots;
  if (contest.private_testing && contest.id === MRWSSW15_OWNER.id) return MRWSSW15_OWNER.spots;
  if (contest.private_testing && contest.id === PSWASW14_OWNER.id) return PSWASW14_OWNER.spots;
  if (contest.private_testing && contest.id === PAKIND19_OWNER.id) return PAKIND19_OWNER.spots;
  if (contest.private_testing && contest.id === ABAEME14_OWNER.id) return ABAEME14_OWNER.spots;
  if (contest.private_testing && contest.id === RDCYLS13_OWNER.id) return RDCYLS13_OWNER.spots;
  if (contest.private_testing && contest.id === MSW_NOV6_REFERENCE.id) return MSW_NOV6_REFERENCE.spots;
  if (contest.private_testing && contest.id === YLS_REFERENCE.id) return YLS_REFERENCE.spots;
  if (contest.private_testing && contest.id === PKA_REFERENCE.id) return PKA_REFERENCE.spots;
  if (contest.private_testing && contest.id === CWR_REFERENCE.id) return CWR_REFERENCE.spots;
  if (contest.private_testing && contest.id === ABA_REFERENCE.id) return ABA_REFERENCE.spots;
  if (contest.private_testing && contest.id === UTT_REFERENCE.id) return UTT_REFERENCE.spots;
  if (contest.private_testing && contest.id === HAW_REFERENCE.id) return HAW_REFERENCE.spots;
  if (contest.private_testing && contest.id === UTY_REFERENCE.id) return UTY_REFERENCE.spots;
  if (contest.private_testing && contest.id === UAB_REFERENCE.id) return UAB_REFERENCE.spots;
  if (contest.private_testing && contest.id === PSW_REFERENCE.id) return PSW_REFERENCE.spots;
  if (contest.private_testing && contest.id === RDC_REFERENCE.id) return RDC_REFERENCE.spots;
  if (contest.private_testing && contest.id === ABAYLS_REFERENCE.id) return ABAYLS_REFERENCE.spots;
  if (contest.private_testing && contest.id === NZIND13_REFERENCE.id) return NZIND13_REFERENCE.spots;
  if (contest.private_testing && contest.id === HAW_VIEWER_REFERENCE.id) return HAW_VIEWER_REFERENCE.spots;
  if (contest.private_testing && contest.id === PSW_VIEWER_REFERENCE.id) return PSW_VIEWER_REFERENCE.spots;
  if (contest.private_testing && contest.id === ABAUTT16_VIEWER.id) return ABAUTT16_VIEWER.spots;
  if (contest.private_testing && contest.id === BHW_REFERENCE.id) return BHW_REFERENCE.spots;
  if (contest.private_testing && contest.id === SSW_REFERENCE.id) return SSW_REFERENCE.spots;
  if (contest.private_testing && contest.id === OWNER_INDNZ_REFERENCE.id) return OWNER_INDNZ_REFERENCE.spots;
  return contest.final_snapshot?.simulation?.fieldSize ?? (contest.private_testing && contest.payout_config?.privateFieldWeights ? contest.total_spots : contest.entries.length);
}
export function validDreamTeam(players: ContestPlayer[]) {
  if (players.length !== 11 || new Set(players.map((p) => p.id)).size !== 11 || players.some((p) => !p.role || !p.side)) return false;
  const limits: Record<PlayerRole, [number, number]> = { WK: [1, 4], BAT: [3, 6], AR: [1, 4], BOWL: [3, 6] };
  return ROLES.every(({ key }) => { const n = players.filter((p) => p.role === key).length; return n >= limits[key][0] && n <= limits[key][1]; }) && [...new Set(players.map((p) => p.side))].every((side) => players.filter((p) => p.side === side).length <= 7);
}
/** User-built teams: any 11 distinct players, no role, per-side or credit limits (owner's choice). */
/** Cricket team rules from the original app: 11 players, max 10 from one side, 1-8 per role, 100 credits. */
const TEAM_RULES = { size: 11, maxPerSide: 10, minPerRole: 1, maxPerRole: 8, credits: 100 } as const;
const roleName: Record<string, string> = { WK: "Wicket-Keeper", BAT: "Batter", AR: "All-Rounder", BOWL: "Bowler" };
/** Why adding `p` would break a rule (null = allowed). */
export function addPlayerError(selected: ContestPlayer[], p: ContestPlayer): string | null {
  if (selected.length >= TEAM_RULES.size) return "Select only 11 players";
  if (p.side && selected.filter((x) => x.side === p.side).length >= TEAM_RULES.maxPerSide) return `Max ${TEAM_RULES.maxPerSide} players from 1 team`;
  if (p.role && selected.filter((x) => x.role === p.role).length >= TEAM_RULES.maxPerRole) return `Maximum of ${TEAM_RULES.maxPerRole} ${roleName[p.role]}s per team`;
  const next = [...selected, p];
  const missing = ["WK", "BAT", "AR", "BOWL"].filter((r) => !next.some((x) => x.role === r));
  if (TEAM_RULES.size - next.length < missing.length) return `Select at least 1 ${roleName[missing[0] ?? "WK"]}`;
  if (next.every((x) => x.credits !== undefined) && next.reduce((s, x) => s + (x.credits ?? 0), 0) > TEAM_RULES.credits) return "Not enough credits left";
  return null;
}
export function teamRuleError(players: ContestPlayer[]): string | null {
  if (players.length !== TEAM_RULES.size || new Set(players.map((p) => p.id)).size !== TEAM_RULES.size || !players.every((p) => p.role && p.side)) return "Select 11 players";
  const sides = new Map<string, number>(); players.forEach((p) => sides.set(p.side!, (sides.get(p.side!) ?? 0) + 1));
  if ([...sides.values()].some((n) => n > TEAM_RULES.maxPerSide)) return `Max ${TEAM_RULES.maxPerSide} players from 1 team`;
  for (const r of ["WK", "BAT", "AR", "BOWL"]) {
    const n = players.filter((p) => p.role === r).length;
    if (n < TEAM_RULES.minPerRole) return `Select at least 1 ${roleName[r]}`;
    if (n > TEAM_RULES.maxPerRole) return `Maximum of ${TEAM_RULES.maxPerRole} ${roleName[r]}s per team`;
  }
  if (players.every((p) => p.credits !== undefined) && players.reduce((s, p) => s + (p.credits ?? 0), 0) > TEAM_RULES.credits) return "Not enough credits left";
  return null;
}
export function validUserTeam(players: ContestPlayer[]) {
  return teamRuleError(players) === null;
}
export function parseMatch(raw: string): Match | null {
  try { const m = JSON.parse(raw); return m && typeof m.id === "string" && m.a?.code && m.b?.code ? m as Match : null; } catch { return null; }
}/** "Beth Patterson" → "B Patterson", the short label used on the team ground. */
export function shortName(name: string) {
  if (name.trim() === "Ur Rahman") return name.trim();
  const w = name.trim().split(/\s+/);
  if (w.length > 1 && w[0] && /^[A-Z]{1,3}$/.test(w[0])) return name.trim(); // already initials, e.g. "LS Bajwa"
  return w.length > 1 && w[0] ? `${w[0][0]} ${w.slice(1).join(" ")}` : name;
}
export function isWomenMatch(m: Pick<Match, "a" | "b"> & { league?: string }) {
  return /-W$/i.test(m.a.code) || /-W$/i.test(m.b.code) || /women/i.test(`${m.a.name ?? ""} ${m.b.name ?? ""} ${m.league ?? ""}`);
}
/** Best valid 11 by final API points from every player picked in the contest (role 1-4/3-6, max 7 per side). */
export function autoDreamTeam(entries: ContestEntry[], scores: PlayerScore[]): string[] {
  const limits: Record<PlayerRole, [number, number]> = { WK: [1, 4], BAT: [3, 6], AR: [1, 4], BOWL: [3, 6] };
  const pool = [...new Map(entries.flatMap((e) => e.players).map((p) => [p.id, p])).values()]
    .flatMap((p) => { const s = scores.find((x) => x.name === p.name); return p.role && p.side && s && Number.isFinite(s.pts) ? [{ p, pts: s.pts }] : []; })
    .sort((a, b) => b.pts - a.pts);
  const picked: ContestPlayer[] = [];
  const count = (r: PlayerRole) => picked.filter((p) => p.role === r).length;
  for (const { p } of pool) {
    if (picked.length === 11) break;
    const role = p.role as PlayerRole;
    if (count(role) >= limits[role][1] || picked.filter((x) => x.side === p.side).length >= 7) continue;
    const need = ROLES.reduce((n, { key }) => n + Math.max(0, limits[key][0] - count(key) - (key === role ? 1 : 0)), 0);
    if (11 - picked.length - 1 < need) continue;
    picked.push(p);
  }
  return validDreamTeam(picked) ? picked.map((p) => p.id) : [];
}
/** Winnings shown under each rank of a finished contest: the prize ladder, with the viewer's own credited win where known. */
export function displayPayouts(contest: Contest, results: ContestResult[], viewer?: { userId?: string | undefined; amount?: number | undefined }) {
  if (!contest.final_snapshot) return results;
  const tiers = breakup(contest.prize, Math.max(autoTeams(contest.prize), contest.entries.length));
  return viewerDisplayPayouts(contest, results.map((r) => {
    if (r.payout !== null) return r;
    const e = contest.entries.find((x) => x.id === r.entryId);
    // The viewer's own winning is only what the finalized snapshot recorded, so Home, match and contest screens show one identical amount.
    if (viewer?.userId && e?.userId === viewer.userId) return { ...r, payout: 0 };
    return { ...r, payout: tierAmount(tiers, r.rank) };
  }), viewer?.userId);
}
export const rupees = (label?: string) => { const n = Number(String(label ?? "").replace(/[^\d]/g, "")); return n > 0 ? n : undefined; };
