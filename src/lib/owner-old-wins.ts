import { formatINR } from "./inr";
/** Owner history presentation only: newest win remains exact, older wins show ₹49. */
export function capOwnerOldWins<T extends { id: string; won?: string | undefined; time?: string }>(sortedNewestFirst: T[]): T[] {
  let seenLatest = false;
  return sortedNewestFirst.map(m => {
    if (!m.won) return m;
    if (!seenLatest) { seenLatest = true; return m; }
    return { ...m, won: formatINR(49) };
  });
}
