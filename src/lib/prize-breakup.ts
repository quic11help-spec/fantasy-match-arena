/** Prize ladder shaped like the Come app (rank range end, amount at a ₹1.66 Crore Mega). */
const LADDER: [number, number][] = [
  [1, 2800000], [2, 450000], [3, 220000], [4, 130000], [5, 90000], [6, 85000], [7, 80000], [8, 75000], [9, 70000], [10, 65000],
  [15, 30000], [20, 20000], [29, 8000], [39, 5000], [49, 3000], [61, 2400], [76, 1800], [96, 1500], [136, 1000], [186, 900],
  [246, 850], [316, 750], [391, 700], [481, 650], [571, 600], [661, 550], [771, 500], [891, 450], [1021, 300], [1201, 200],
  [1401, 150], [2001, 100], [75601, 60], [218401, 49],
];
/** Rupee value of a Mega label like "₹40 Lakhs" / "₹1.66 Crores". */
export function megaRupees(label?: string): number {
  const m = label?.match(/([\d.]+)\s*(Lakh|Crore)/i);
  if (!m) return 16600000;
  return Number(m[1]) * (/crore/i.test(m[2]!) ? 1e7 : 1e5);
}
const nice = (v: number) => (v >= 100000 ? Math.round(v / 1000) * 1000 : v >= 1000 ? Math.round(v / 50) * 50 : Math.max(70, Math.round(v / 10) * 10));
export function inrLabel(v: number) {
  if (v >= 1e7) return `₹${(v / 1e7).toFixed(2).replace(/\.00$/, "")} Crore`;
  if (v >= 1e5) return `₹${(v / 1e5).toFixed(2).replace(/\.00$/, "")} Lakhs`;
  return `₹${v.toLocaleString("en-IN")}`;
}
export type Tier = { from: number; to: number; amount: number };
/** Split the Mega over the ladder: the two lowest tiers stay ₹60/₹49, the rest scale to the Mega. */
/** Dream11-style: Mega ≈ 80% of (₹49 × teams), so teams ≈ Mega / 39.2. */
export function autoTeams(megaLabel?: string) { return Math.round(megaRupees(megaLabel) / (49 * 0.8)); }
/** About half the teams win; the bottom half of winners gets ₹49/₹60 back, the rest of the Mega scales over the ranked ladder. */
export function breakup(megaLabel?: string, spots = 218401, firstPrize?: number): Tier[] {
  const M = megaRupees(megaLabel);
  const top = LADDER.filter(([, a]) => a > 60);
  let prev = 0;
  const tiers: Tier[] = top.map(([to, amt]) => { const t = { from: prev + 1, to, amount: amt }; prev = to; return t; });
  const tailN = Math.max(0, Math.floor(spots * 0.5) - prev);
  let n60 = Math.floor(tailN * 0.2), n49 = tailN - n60;
  let tailSum = n60 * 60 + n49 * 49;
  if (tailSum > M * 0.7) { const f = (M * 0.7) / tailSum; n60 = Math.floor(n60 * f); n49 = Math.floor(n49 * f); tailSum = n60 * 60 + n49 * 49; }
  const fixed = firstPrize !== undefined && firstPrize > 0 ? Math.min(firstPrize, M - tailSum) : undefined;
  const scaled = fixed === undefined ? tiers : tiers.slice(1);
  const base = scaled.reduce((s, t) => s + (t.to - t.from + 1) * t.amount, 0);
  const k = (M - tailSum - (fixed ?? 0)) / base;
  const out = tiers.map((t, i) => ({ ...t, amount: fixed !== undefined && i === 0 ? fixed : nice(t.amount * k) }));
  if (n60) { out.push({ from: prev + 1, to: prev + n60, amount: 60 }); prev += n60; }
  if (n49) out.push({ from: prev + 1, to: prev + n49, amount: 49 });
  const sum = out.reduce((s, t) => s + (t.to - t.from + 1) * t.amount, 0);
  if (fixed === undefined && out[0]) out[0].amount = Math.max(0, Math.floor((out[0].amount + M - sum) / 1000) * 1000); // total never above Mega
  else if (out[1] && sum > M) out[1].amount -= Math.ceil(sum - M); // fixed 1st prize: trim rank 2 so the total never exceeds the Mega
  return out.filter((t) => t.from <= spots).map((t) => ({ ...t, to: Math.min(t.to, spots) }));
}
/** Rupee amount paid at a rank (tied ranks share the amount of their rank), or null outside the winners. */
export function tierAmount(tiers: Tier[], rank: number | null) {
  if (!rank) return null;
  return tiers.find((x) => rank >= x.from && rank <= x.to)?.amount ?? null;
}
