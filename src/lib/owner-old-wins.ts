import { formatINR } from "./inr";
/**
 * Owner history presentation only. The match the admin set last in Rank Switch (newest rankAppliedAt) keeps its
 * exact win; without any stamp the newest-dated win stays exact. Every other win shows ₹49, except matches whose
 * old winning the admin already chose (oldWinSet: ₹49/₹60 stored on the match), which keep that value.
 */
export function capOwnerOldWins<T extends { id: string; won?: string | undefined; time?: string; rankAppliedAt?: number; oldWinSet?: boolean }>(sortedNewestFirst: T[]): T[] {
  const applied = sortedNewestFirst.reduce<T | undefined>((best, m) => (m.won && (m.rankAppliedAt ?? 0) > (best?.rankAppliedAt ?? 0) ? m : best), undefined);
  const keep = applied ?? sortedNewestFirst.find(m => m.won);
  return sortedNewestFirst.map(m => {
    if (!m.won || m === keep || m.oldWinSet) return m;
    return { ...m, won: formatINR(49) };
  });
}
