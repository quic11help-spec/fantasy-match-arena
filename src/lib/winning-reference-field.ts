import { fillTierGaps } from './fill-tier-gaps';
import type { ContestEntry, ContestResult } from './contest-model';

type PrizeBand = { from: number; to: number; amount: number };
type ReferenceFieldOptions = {
  prefix: string;
  startRank: number;
  tiers: readonly PrizeBand[];
  count?: number;
  names?: readonly string[];
  /** Display points of the first generated row; each lower rank drops 0.5. */
  topPoints: number;
};

/** Shared marker across every screenshot fixture, not one match's hard-coded prefix. */
export function isWinningReferenceEntry(entry: Pick<ContestEntry, 'id' | 'userId'>) {
  return !entry.userId && /-reference-\d+$/.test(entry.id);
}

/** Keep the whole bounded reference field visible; retain existing limits on unrelated boards. */
export function winningBoardLimit(entries: readonly ContestEntry[], privateTesting: boolean, resultCount: number) {
  return entries.some(isWinningReferenceEntry) ? resultCount : privateTesting ? 200 : resultCount;
}

/** Display-only names: never pass these entries/results to settlement or account creation. */
export function winningReferenceField({ prefix, startRank, tiers, count = 250, names = [], topPoints }: ReferenceFieldOptions) {
  if (!Number.isInteger(count) || count < 200 || count > 300) throw new Error('Reference field must contain 200–300 names');
  if (!prefix || !Number.isSafeInteger(startRank) || startRank < 1) throw new Error('Reference field needs a stable prefix and starting rank');
  tiers = fillTierGaps(tiers);
  const entries: ContestEntry[] = [];
  const results: ContestResult[] = [];
  for (let i = 0; i < count; i++) {
    const rank = startRank + i;
    const id = `${prefix}-reference-${rank}`;
    const amount = tiers.find(tier => tier.from <= rank && tier.to >= rank)?.amount;
    entries.push({ id, user: names[i] ?? `User${2348873 + i * 7919}`, code: '', team: 'T1', players: [], captain: '', viceCaptain: '' });
    const points = typeof topPoints === 'number' && Number.isFinite(topPoints) ? Math.max(0, topPoints - i * 0.5) : null;
    results.push({ entryId: id, points, rank, payout: typeof amount === 'number' && Number.isFinite(amount) && amount >= 0 ? amount : null });
  }
  return { entries, results };
}