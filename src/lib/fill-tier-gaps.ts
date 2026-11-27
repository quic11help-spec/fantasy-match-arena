type Band = { from: number; to: number; amount: number };
const round = (n: number) => n >= 10000 ? Math.round(n / 500) * 500 : n >= 1000 ? Math.round(n / 100) * 100 : Math.round(n / 10) * 10;
/** Ranks up to this many are filled one-by-one; wider gaps are split into a few bands. */
const MAX_SINGLE = 15;
const MAX_BANDS = 8;
/** Display-only: fills unsupplied prize ranks between two known bands with a smooth step-down. */
export function fillTierGaps<T extends Band>(tiers: readonly T[]): (T | Band)[] {
  const sorted = [...tiers].filter((t) => t.to >= t.from).sort((a, b) => a.from - b.from);
  const out: (T | Band)[] = [];
  sorted.forEach((t, i) => {
    out.push(t);
    const next = sorted[i + 1];
    if (!next || next.from <= t.to + 1 || t.amount <= 0 || next.amount <= 0) return;
    const gap = next.from - t.to - 1;
    const bands = Math.min(gap, gap <= MAX_SINGLE ? gap : MAX_BANDS);
    const amountAt = (k: number) => Math.max(next.amount, Math.min(t.amount, round(t.amount * Math.pow(next.amount / t.amount, k))));
    let start = t.to + 1;
    for (let b = 0; b < bands; b++) {
      // geometric band widths so early ranks stay narrow
      const end = b === bands - 1 ? next.from - 1 : Math.max(start, t.to + Math.round(Math.pow(gap, (b + 1) / bands)));
      out.push({ from: start, to: end, amount: amountAt((b + 1) / (bands + 1)) });
      start = end + 1;
      if (start >= next.from) break;
    }
  });
  return out;
}
