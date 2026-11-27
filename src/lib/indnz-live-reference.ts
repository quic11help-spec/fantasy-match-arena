import type { Contest, ContestEntry, ContestResult } from "./contest-model";
import { boardTopTeams } from "./team-access";
import type { Tier } from "./prize-breakup";
import { ownsBoardPreview } from "./board-fill";
import { indnzScreenshotResults } from "./indnz-screenshot-points";

/** Owner's screenshot presentation only; never changes stored payouts or settlement. */
export const INDNZ_LIVE_REFERENCE = {
  contestId: "1f589d08-2ebb-4c63-81e7-3841d9296594",
  prize: "₹1.22 Crores", spots: 312287, first: 1888688, firstWas: 1550000, lastWas: 140400,
};
type ReferenceContest = Pick<Contest, "id" | "private_testing" | "payout_config"> & { entries?: ContestEntry[] };
export const INDNZ_PREVIEW_USER = "04568a4d-9859-4d96-a7a4-f361e1907867";
export const INDNZ_FOUR_TEAM_USER = "293d68e9-262f-41e5-9229-1adefe58eb96";
export const INDNZ_FIRST_TEAM_USER = "435a5c46-78bf-469c-9ff5-5cc49d30bbc7";
export const INDNZ_NEXT_FIRST_TEAM_USER = "fd5e238b-4315-424f-bb9b-563fa4060303";
const firstTeamUsers = new Set([INDNZ_FIRST_TEAM_USER, INDNZ_NEXT_FIRST_TEAM_USER]);
export function indnzLiveReference(c: ReferenceContest | undefined, userId?: string) {
  const participant = (userId === INDNZ_PREVIEW_USER || userId === INDNZ_FOUR_TEAM_USER || firstTeamUsers.has(userId ?? "")) && c?.entries?.some(e => e.userId === userId && e.id.startsWith("mega-"));
  return c?.private_testing && c.id === INDNZ_LIVE_REFERENCE.contestId && (ownsBoardPreview(c, userId) || participant) ? INDNZ_LIVE_REFERENCE : null;
}
export const INDNZ_VISIBLE_TIERS: Tier[] = [
  [1, 1, 1888688], [2, 2, 620000], [3, 3, 300000], [4, 4, 150000], [5, 5, 80000],
  [23, 33, 1700], [34, 55, 1000], [56, 100, 700], [101, 190, 400], [191, 490, 200],
  [491, 4990, 100], [4991, 48600, 60], [48601, 168048, 49],
].map(([from = 0, to = 0, amount = 0]) => ({ from, to, amount }));

/** Entries the viewer treats as "my team": own entries, plus the owner's main preview team on this reference board. Display-only. */
export function viewerEntryIds(c: ReferenceContest, userId?: string): Set<string> {
  const entries = c.entries ?? [];
  const main = !!indnzLiveReference(c, userId) && ownsBoardPreview(c, userId);
  return new Set(entries.filter(e => !!userId && (e.userId === userId || (main && e.userId === INDNZ_PREVIEW_USER))).map(e => e.id));
}
/** Owner preview label only; never attaches a real account or changes scores. */
export function indnzFirstEntry(c: ReferenceContest, results: ContestResult[], entry: ContestEntry, viewerId?: string): ContestEntry {
  if (c.entries?.some(e => e.userId === INDNZ_PREVIEW_USER)) return entry;
  if (!indnzLiveReference(c, viewerId) || boardTopTeams(results)[0]?.entryId !== entry.id) return entry;
  return { ...entry, user: "User637405", code: "9B148", team: "T1" };
}
export function indnzFirstHighlight(c: ReferenceContest, results: ContestResult[], entryId: string, viewerId?: string) {
  if (viewerId === INDNZ_FOUR_TEAM_USER) return !!indnzLiveReference(c, viewerId) && !!c.entries?.some(e => e.id === entryId && e.userId === viewerId);
  if (c.entries?.some(e => e.userId === INDNZ_PREVIEW_USER)) return !!indnzLiveReference(c, viewerId) && c.entries.some(e => e.id === entryId && e.userId === INDNZ_PREVIEW_USER);
  return !!indnzLiveReference(c, viewerId) && boardTopTeams(results)[0]?.entryId === entryId;
}

/** Explicit account reference only: API points/rosters stay intact; never called by settlement. */
export function indnzFourTeamDisplay(c: ReferenceContest, results: ContestResult[], viewerId?: string): ContestResult[] {
  return indnzScreenshotResults({ ...c, entries: c.entries ?? [] }, firstRankDisplay(c, results, viewerId), viewerId);
}
function firstRankDisplay(c: ReferenceContest, results: ContestResult[], viewerId?: string): ContestResult[] {
  if (firstTeamUsers.has(viewerId ?? "") && indnzLiveReference(c, viewerId)) {
    const main = c.entries?.find(e => e.userId === viewerId && e.id.startsWith("mega-") && e.team === "T1");
    const result = results.find(r => r.entryId === main?.id);
    if (!result || result.points === null || !Number.isFinite(result.points) || result.rank === null) return results;
    const previousRank = result.rank;
    // Rows tied with the viewer's team on API points take the next places and share those prizes.
    const tied = results.filter(r => r.entryId !== main?.id && r.rank === previousRank).length;
    const amounts = Array.from({ length: tied }, (_, i) => INDNZ_VISIBLE_TIERS.find(t => previousRank + 1 + i >= t.from && previousRank + 1 + i <= t.to)?.amount);
    const tiedPayout = amounts.every(a => a !== undefined) && tied > 0 ? Math.floor(amounts.reduce((s, a) => s + (a ?? 0), 0) / tied) : null;
    return results.map(row => row.entryId === main?.id ? { ...row, rank: 1, payout: INDNZ_LIVE_REFERENCE.first }
      : row.rank === previousRank ? { ...row, rank: previousRank + 1, payout: tiedPayout ?? row.payout }
      : row.rank !== null && row.rank < previousRank ? { ...row, rank: row.rank + 1 } : row);
  }
  if (viewerId !== INDNZ_FOUR_TEAM_USER || !indnzLiveReference(c, viewerId)) return results;
  const mine = (c.entries ?? []).filter(e => e.userId === viewerId && e.id.startsWith("mega-"));
  if (mine.length !== 4 || new Set(mine.map(e => e.team)).size !== 4) return results;
  const main = mine.find(e => e.team === "T1");
  const previousRank = results.find(r => r.entryId === main?.id)?.rank;
  const ranks: Record<string, number> = { T1: 1, T2: 78820, T3: 114482, T4: 153640 };
  return results.map(row => {
    const entry = mine.find(e => e.id === row.entryId);
    if (entry && row.points !== null && row.rank !== null) return { ...row, rank: ranks[entry.team] ?? row.rank, payout: entry.team === "T1" ? INDNZ_LIVE_REFERENCE.first : 49 };
    return previousRank && row.rank !== null && row.rank < previousRank ? { ...row, rank: row.rank + 1 } : row;
  });
}