/**
 * Display-only points for winning teams whose provider score is missing.
 * Estimated rows also get an estimated rank inside their prize band (display only).
 * Never used for settlement or wallets.
 * Ratios measured from the original app (UTT vs UAB, ₹49 Mega): share of the
 * top score earned at each payout/entry multiple.
 */
const RATIO_STEPS: [multiple: number, share: number][] = [[1, 0.71], [1.22, 0.83], [2.04, 0.86], [10, 0.9], [100, 0.95], [1000, 0.99]];

export function prizeShare(multiple: number): number {
  if (!(multiple > 0)) return 0;
  if (multiple <= 1) return 0.71;
  for (let i = 1; i < RATIO_STEPS.length; i++) {
    const [m1, s1] = RATIO_STEPS[i - 1]!, [m2, s2] = RATIO_STEPS[i]!;
    if (multiple <= m2) return s1 + ((Math.log(multiple) - Math.log(m1)) / (Math.log(m2) - Math.log(m1))) * (s2 - s1);
  }
  return 0.99;
}

type Row = { entryId: string; points: number | null | undefined; payout?: number | null; rank?: number | null };
type Band = { from: number; to: number; amount: number };

/** Fill missing points for winning rows; known points are never changed. */
export function withEstimatedPoints<T extends Row>(rows: T[], allRows: Row[], entry: number, tiers: Band[] = []): T[] {
  const known = allRows.filter(r => typeof r.points === "number" && Number.isFinite(r.points));
  const top = known.reduce((m, r) => Math.max(m, r.points as number), 0);
  let n = 0;
  const filled = rows.map(r => {
    if (typeof r.points === "number" && Number.isFinite(r.points)) return r;
    const pay = r.payout ?? 0;
    if (!(pay > 0) || !(top > 0) || !(entry > 0)) return r;
    const same = known.filter(k => k.payout === pay).map(k => k.points as number);
    const base = same.length ? same.reduce((a, b) => a + b, 0) / same.length : top * prizeShare(pay / entry);
    const pts = Math.round((base - n++ * 1.5) * 2) / 2; // half-point steps like the original, distinct per team
    return { ...r, points: pts, __est: true };
  });
  return withEstimatedRanks(filled, tiers) as T[];
}

/** Rank each estimated row inside the prize band of its payout, higher points first, spread evenly. Known ranks never change. */
function withEstimatedRanks<T extends Row & { __est?: boolean }>(rows: T[], tiers: Band[]): Row[] {
  const groups = new Map<number, T[]>();
  for (const r of rows) if (r.__est && !(typeof r.rank === "number" && r.rank > 0)) groups.set(r.payout ?? 0, [...(groups.get(r.payout ?? 0) ?? []), r]);
  const ranks = new Map<string, number>();
  for (const [pay, list] of groups) {
    const band = tiers.find(t => t.amount === pay);
    if (!band) continue;
    const sorted = [...list].sort((a, b) => (b.points as number) - (a.points as number));
    const span = band.to - band.from;
    sorted.forEach((r, i) => ranks.set(r.entryId, band.from + Math.round(((i + 1) / (sorted.length + 1)) * span)));
  }
  return rows.map(({ __est, ...r }) => (ranks.has(r.entryId) ? { ...r, rank: ranks.get(r.entryId)! } : r)) as Row[];
}
