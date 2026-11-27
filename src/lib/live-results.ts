import { contestResults, type Contest, type PlayerScore } from "./contest-model";
import type { Tier } from "./prize-breakup";
import { indnzLiveReference, INDNZ_VISIBLE_TIERS, viewerEntryIds } from "./indnz-live-reference";
import { isSswpsw21, SSWPSW21_TIERS, sswpsw21Results } from './sswpsw21-live-reference';
import { fillTierGaps } from './fill-tier-gaps';

/** Display-only reference amounts; unspecified ranks retain the contest's own ladder. */
export function liveDisplayTiers(contest: Contest, tiers: Tier[], userId?: string): Tier[] {
  if (isSswpsw21(contest)) return fillTierGaps(SSWPSW21_TIERS) as Tier[];
  if (!indnzLiveReference(contest, userId) || contest.final_snapshot) return tiers;
  const remaining = tiers.flatMap((tier) => {
    let parts = [tier];
    for (const reference of INDNZ_VISIBLE_TIERS) {
      parts = parts.flatMap((part) => {
        if (reference.to < part.from || reference.from > part.to) return [part];
        return [
          ...(part.from < reference.from ? [{ ...part, to: reference.from - 1 }] : []),
          ...(part.to > reference.to ? [{ ...part, from: reference.to + 1 }] : []),
        ];
      });
    }
    return parts;
  });
  return [...remaining, ...INDNZ_VISIBLE_TIERS].sort((a, b) => a.from - b.from);
}

export function currentWinningSummary(boards: { contest: Contest; results: ReturnType<typeof contestResults> }[], userId?: string) {
  let amount = 0;
  let contests = 0;
  let unavailable = false;
  if (!userId) return { amount, contests, unavailable: true };
  for (const board of boards) {
    const owned = viewerEntryIds(board.contest, userId);
    const rows = board.results.filter(r => owned.has(r.entryId));
    if (rows.length !== owned.size || rows.some(r => r.payout === null)) unavailable = true;
    const win = rows.reduce((sum, row) => sum + (row.payout ?? 0), 0);
    amount += win;
    if (win > 0) contests++;
  }
  return { amount: Math.round(amount * 100) / 100, contests, unavailable };
}

/** Live prize estimates share occupied positions on ties; never writes a settlement. */
export function liveContestResults(contest: Contest, scores: PlayerScore[], tiers: Tier[]) {
  if (isSswpsw21(contest) && !contest.final_snapshot) return sswpsw21Results(contest, []);
  const results = contestResults(contest, scores);
  if (contest.final_snapshot) return results;
  const counts = new Map<number, number>();
  for (const row of results) if (row.points !== null) counts.set(row.points, (counts.get(row.points) ?? 0) + (contest.private_testing ? contest.payout_config?.privateFieldWeights?.[row.entryId] ?? 1 : 1));
  return results.map((row) => {
    if (row.rank === null || row.points === null) return row;
    const tied = counts.get(row.points) ?? 1;
    let pot = 0;
    for (const tier of tiers) {
      const positions = Math.max(0, Math.min(row.rank + tied - 1, tier.to) - Math.max(row.rank, tier.from) + 1);
      pot += positions * tier.amount;
    }
    return { ...row, payout: Math.floor(pot * 100 / tied) / 100 };
  });
}