import { resultsFor, validateEntry, type Contest, type ContestResult } from "./contest-model";
import type { Tier } from "./prize-breakup";

export type PayoutConfig = { totalTeams: number; entryFee: number; poolPercent: number; fixedPool?: number | undefined; firstPrize?: number | undefined; topPrizes?: number[] | undefined; fixedTiers?: Tier[] | undefined; privateFieldWeights?: Record<string, number> };
export type WinningSelection = { contestId: string; entryIds: string[]; config: PayoutConfig };

export function payoutDistribution(config: PayoutConfig) {
  const { totalTeams, entryFee, poolPercent, fixedPool, topPrizes } = config;
  if (config.fixedTiers?.length) {
    // Exact reference ladder (Winner Take All, Head-to-Head, 2 Winners): pays the whole fixed pool.
    const pool = config.fixedTiers.reduce((sum, t) => sum + (t.to - t.from + 1) * t.amount, 0);
    const collection = Math.round(totalTeams * entryFee * 100) / 100;
    if (fixedPool !== undefined && pool !== fixedPool) throw new Error("Fixed prize ladder must equal the prize pool");
    if (pool > collection) throw new Error("Prize pool must be within collection");
    const winners = config.fixedTiers.at(-1)?.to ?? 0;
    return { collection, pool, retained: Math.round((collection - pool) * 100) / 100, winners, tiers: config.fixedTiers.map((t) => ({ ...t })) };
  }
  const firstPrize = topPrizes?.[0] ?? config.firstPrize;
  if (!Number.isSafeInteger(totalTeams) || totalTeams < 1 || totalTeams > 10_000_000) throw new Error("Enter total teams between 1 and 1 crore");
  if (!Number.isFinite(entryFee) || entryFee <= 0 || !Number.isFinite(poolPercent) || poolPercent <= 0 || poolPercent > 100) throw new Error("Enter valid entry fee and prize percentage");
  const collection = Math.round(totalTeams * entryFee * 100) / 100;
  const pool = Math.floor(fixedPool ?? collection * poolPercent / 100);
  if (!Number.isSafeInteger(pool) || pool < 1 || pool > collection) throw new Error("Prize pool must be positive and within collection");
  if (firstPrize !== undefined && (!Number.isSafeInteger(firstPrize) || firstPrize < 1 || firstPrize > pool)) throw new Error("First prize must be within the prize pool");
  // Smooth weighted ladder; lower half of winners receives entry-fee refunds when affordable.
  // Integer allocation keeps every rupee in the pool and never rounds the total upwards.
  const winners = Math.max(1, Math.min(Math.floor(totalTeams / 2), Math.floor(pool / Math.max(1, Math.floor(entryFee)))));
  const refund = Math.max(1, Math.floor(entryFee));
  const refundCount = Math.min(Math.floor(winners * 0.8), Math.floor(pool * 0.6 / refund));
  const topCount = winners - refundCount;
  if (firstPrize !== undefined && firstPrize < refund && refundCount) throw new Error("First prize cannot be below the refund tier");
  const topBudget = pool - refundCount * refund;
  if (firstPrize !== undefined && (firstPrize > topBudget || (topCount === 1 && firstPrize !== topBudget))) throw new Error("First prize leaves an invalid amount for other winning ranks");
  const values = new Array<number>(topCount).fill(0);
  const fixed = topPrizes?.length ? topPrizes : firstPrize !== undefined ? [firstPrize] : [];
  if (fixed.length > topCount || fixed.some((v, i) => !Number.isSafeInteger(v) || v < 1 || (i > 0 && v > (fixed[i - 1] ?? 0)))) throw new Error("Top prizes must be whole rupees in descending order");
  const start = fixed.length;
  fixed.forEach((v, i) => { values[i] = v; });
  const budget = topBudget - fixed.reduce((a, b) => a + b, 0);
  const minimum = refundCount ? refund : 0;
  const n = topCount - start;
  if (budget < n * minimum) throw new Error("Not enough prize pool for the winning ranks");
  // Weighted ladder below fixed prizes; amounts above the last fixed prize are capped and re-spread (water-filling).
  const cap = start ? (values[start - 1] ?? 0) : Infinity;
  const spare = budget - n * minimum;
  const capped = new Set<number>();
  let used = 0;
  for (let round = 0; round < 50; round++) {
    let weight = 0;
    for (let i = start; i < topCount; i++) if (!capped.has(i)) weight += 1 / Math.pow(i + 1, 1.25);
    const free = capped.size ? spare - capped.size * (cap - minimum) : spare;
    let changed = false;
    used = capped.size ? capped.size * cap : 0;
    for (let i = start; i < topCount; i++) {
      if (capped.has(i)) { values[i] = cap; continue; }
      const amount = minimum + Math.floor(free * (1 / Math.pow(i + 1, 1.25)) / weight);
      if (amount > cap) { capped.add(i); changed = true; }
      values[i] = Math.min(amount, cap); used += values[i] ?? 0;
    }
    if (!changed) break;
  }
  let remainder = budget - used;
  // Spread rounding across top ranks, preserving descending payouts.
  for (let i = start; remainder > 0 && i < topCount; i++) if ((values[i] ?? 0) < cap) { values[i] = (values[i] ?? 0) + 1; remainder--; }
  if (remainder > 0) throw new Error("Prize pool cannot be fully distributed below the fixed prizes");
  if (start && (values[start] ?? 0) > (values[start - 1] ?? 0)) throw new Error("First prize is too small for this distribution");
  const tiers: Tier[] = [];
  values.forEach((amount, i) => {
    const last = tiers.at(-1);
    if (last?.amount === amount) last.to = i + 1;
    else tiers.push({ from: i + 1, to: i + 1, amount });
  });
  if (refundCount) {
    const last = tiers.at(-1);
    if (last?.amount === refund) last.to = winners;
    else tiers.push({ from: topCount + 1, to: winners, amount: refund });
  }
  return { collection, pool, retained: Math.round((collection - pool) * 100) / 100, winners, tiers };
}

export function defaultPayoutConfig(contest: Contest): PayoutConfig {
  return contest.payout_config ?? { totalTeams: contest.final_snapshot?.simulation?.fieldSize ?? (contest.total_spots || contest.entries.length), entryFee: contest.entry_fee, poolPercent: 80 };
}

export function payoutAtRank(tiers: Tier[], rank: number) {
  return tiers.find((t) => rank >= t.from && rank <= t.to)?.amount ?? 0;
}

export function calculatedContest(contest: Contest, config: PayoutConfig) {
  if (!contest.finalized_at || !contest.final_snapshot?.points.length || !contest.provider_id) throw new Error("Finalize this match with API points first");
  if (config.totalTeams < contest.entries.length) throw new Error("Total teams cannot be less than saved entries");
  const distribution = payoutDistribution(config);
  const scores = contest.final_snapshot.points;
  if (new Set(scores.map((s) => s.name)).size !== scores.length || scores.some((s) => !Number.isFinite(s.pts))) throw new Error("Invalid API player points");
  contest.entries.forEach(validateEntry);
  const base = resultsFor(contest.entries, scores);
  if (base.some((r) => r.points === null)) throw new Error("API points are missing for a selected player");
  const simulation = contest.final_snapshot.simulation;
  if (!contest.private_testing && (simulation || config.totalTeams !== contest.entries.length)) throw new Error("Real payouts need every entered team, not a simulated or partial field");
  if (simulation && simulation.fieldSize !== config.totalTeams) throw new Error("Total teams must match the preserved simulated field");
  if (simulation && simulation.scoreCounts.reduce((sum, [, count]) => sum + count, 0) !== config.totalTeams) throw new Error("Simulated field is incomplete");
  const counts = new Map<number, number>();
  base.forEach((r) => { if (r.points !== null) counts.set(r.points, (counts.get(r.points) ?? 0) + 1); });
  const field = simulation ? new Map(simulation.scoreCounts) : counts;
  const results: ContestResult[] = base.map((r) => {
    const points = r.points ?? 0;
    let rank = 1;
    for (const [score, count] of field) if (score > points) rank += count;
    const tied = field.get(points) ?? 0;
    if (!tied || rank + tied - 1 > config.totalTeams) throw new Error("Team score is absent from the contest field");
    // Ties share the prizes of all occupied positions; no invented tie-breaking ranks.
    let pot = 0;
    for (const tier of distribution.tiers) {
      const positions = Math.max(0, Math.min(rank + tied - 1, tier.to) - Math.max(rank, tier.from) + 1);
      pot += positions * tier.amount;
    }
    return { ...r, rank, payout: Math.floor(pot * 100 / tied) / 100 };
  });
  return { ...distribution, results, realField: !contest.private_testing && !simulation && config.totalTeams === contest.entries.length };
}

export function selectedWinning(contests: Contest[], selections: WinningSelection[], userId: string) {
  if (!selections.length || selections.length > 20 || new Set(selections.map((s) => s.contestId)).size !== selections.length) throw new Error("Select 1–20 different contests");
  const teamIds = new Set<string>();
  const details = selections.map((selection) => {
    const contest = contests.find((c) => c.id === selection.contestId);
    if (!contest) throw new Error("Contest unavailable");
    if (!selection.entryIds.length || new Set(selection.entryIds).size !== selection.entryIds.length) throw new Error("Select different entered teams");
    const calculation = calculatedContest(contest, selection.config);
    const rows = selection.entryIds.map((id) => {
      const entry = contest.entries.find((e) => e.id === id && e.userId === userId);
      const result = calculation.results.find((r) => r.entryId === id);
      if (!entry || !result) throw new Error("Selected team does not belong to this user");
      const rosterKey = JSON.stringify([contest.provider_id, entry.players.map((p) => p.id).sort(), entry.captain, entry.viceCaptain]);
      teamIds.add(rosterKey);
      return { ...result, team: entry.team };
    });
    return { contestId: contest.id, title: contest.title, config: selection.config, ...calculation, rows };
  });
  return { amount: Math.round(details.reduce((sum, d) => sum + d.rows.reduce((s, r) => s + (r.payout ?? 0), 0), 0) * 100) / 100, teams: teamIds.size, contests: details.length, canCredit: details.every((d) => d.realField), details };
}
/** Top-rank ladder of the reference ₹39.20 Lakh mega contest (₹6 L, ₹2.70 L, ₹1.20 L, ₹60,000, ₹30,000, ₹20,000, ₹15,000), scaled to a pool. */
const REFERENCE_TOP_PRIZES = [600000, 270000, 120000, 60000, 30000, 20000, 15000] as const;
const REFERENCE_POOL = 3920000;
export function referenceTopPrizes(config: PayoutConfig): number[] | undefined {
  const pool = config.fixedPool ?? Math.floor(config.totalTeams * config.entryFee * config.poolPercent / 100);
  const ratio = pool / REFERENCE_POOL;
  const prizes = REFERENCE_TOP_PRIZES.map((v) => Math.round((v * ratio) / 10) * 10);
  try { payoutDistribution({ ...config, topPrizes: prizes }); return prizes; } catch { return undefined; }
}
