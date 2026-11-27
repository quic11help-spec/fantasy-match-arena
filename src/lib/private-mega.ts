import { inrLabel } from "./prize-breakup";
import { validateEntry, validDreamTeam, type ContestEntry, type ContestPlayer, type ContestResult, type PlayerScore } from "./contest-model";
import { payoutDistribution, type PayoutConfig } from "./winning-calculator";

export function rankInField(points: number, counts: Map<number, number>) {
  let rank = 1;
  for (const [score, count] of counts) if (score > points) rank += count;
  return rank;
}

/** Private synthetic field only. Lower locked entries repeat sampled rosters; every repeated entry is counted.
 * Points and competition ranks are never capped to force an owned winner. No accounts or wallet writes. */
export function buildPrivateMega(owned: ContestEntry[], pool: ContestPlayer[], scores: PlayerScore[], fieldSize = 600000, visibleSize = 200, firstPrize?: number, config?: PayoutConfig, sampleLimit = 20000, singleLimit = 200, templates: ContestEntry[] = []) {
  if (!Number.isSafeInteger(fieldSize) || fieldSize < owned.length || fieldSize > 10000000 || visibleSize < 1) throw new Error("Invalid field size");
  owned.forEach(validateEntry);
  templates.forEach(validateEntry);
  if (new Set(pool.map((p) => p.name)).size !== pool.length || new Set(scores.map((p) => p.name)).size !== scores.length || scores.some((p) => !Number.isFinite(p.pts))) throw new Error("Invalid API player pool");
  let seed = 30102026;
  const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const scoreMap = new Map(scores.map((p) => [p.name, p.pts]));
  const pointsFor = (e: ContestEntry) => e.players.reduce((s, p) => {
    const value = scoreMap.get(p.name);
    if (value === undefined) throw new Error(`Missing API score: ${p.name}`);
    return s + value * (p.id === e.captain ? 2 : p.id === e.viceCaptain ? 1.5 : 1);
  }, 0);
  const byRole = new Map(["WK", "BAT", "AR", "BOWL"].map((role) => [role, pool.filter((p) => p.role === role && scoreMap.has(p.name))]));
  const pick = (role: string, n: number) => {
    const list = [...(byRole.get(role) ?? [])];
    if (list.length < n) throw new Error("Incomplete player pool");
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]] as [ContestPlayer, ContestPlayer]; }
    return list.slice(0, n);
  };
  const counts = new Map<number, number>();
  const add = (pts: number, n = 1) => counts.set(pts, (counts.get(pts) ?? 0) + n);
  owned.forEach((e) => add(pointsFor(e)));
  const slots = Math.min(200, visibleSize, fieldSize - owned.length);
  const remaining = fieldSize - owned.length;
  const samples = Math.min(sampleLimit, remaining);
  const seen = new Set<string>();
  const pool2: { e: ContestEntry; pts: number }[] = [];
  for (let i = 0; i < samples * 3 && pool2.length < samples; i++) {
    let players: ContestPlayer[];
    let attempts = 0;
    if (templates.length) {
      const template = templates[Math.floor(random() * templates.length)];
      if (!template) throw new Error("Saved team unavailable");
      players = template.players;
    } else do {
      players = [...pick("WK", 1), ...pick("BAT", 4), ...pick("AR", 3), ...pick("BOWL", 3)];
      if (++attempts > 100) throw new Error("Cannot form a valid eleven from the API pool");
    } while (!validDreamTeam(players));
    const ci = Math.floor(random() * 11), vi = (ci + 1 + Math.floor(random() * 10)) % 11;
    const captain = players[ci], vice = players[vi];
    if (!captain || !vice) throw new Error("Incomplete team");
    const key = `${players.map((p) => p.id).sort().join(",")}|${captain.id}|${vice.id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const n = pool2.length;
    const e: ContestEntry = { id: `mega-${n}`, user: `User${100000 + n}`, code: `M${n.toString(36).toUpperCase().padStart(5, "0")}`, team: "T1", players, captain: captain.id, viceCaptain: vice.id };
    pool2.push({ e, pts: pointsFor(e) });
  }
  if (!pool2.length && remaining > 0) throw new Error("Cannot form a valid eleven from the API pool");
  pool2.sort((a, b) => b.pts - a.pts);
  // Rare high scores stay single entries (distinct visible ranks); the bulk of the field repeats lower sampled rosters.
  const singles = Math.min(singleLimit, slots, pool2.length, remaining);
  const fieldWeights: Record<string, number> = Object.fromEntries(owned.map((e) => [e.id, 1]));
  const rest = pool2.length - singles, bulk = remaining - singles;
  // Every rest roster counts at least once; extra repeats grow steeply toward lower scores so visible ranks stay consecutive.
  const extra = Math.max(0, bulk - rest);
  const w = (j: number) => (j + 1) ** 3;
  let wSum = 0; for (let j = 0; j < rest; j++) wSum += w(j);
  const shares = Array.from({ length: rest }, (_, j) => Math.floor(extra * w(j) / wSum));
  let left = extra - shares.reduce((a, b) => a + b, 0);
  for (let j = rest - 1; left > 0 && j >= 0; j--, left--) shares[j]! += 1;
  pool2.forEach((t, i) => {
    const n = i < singles ? 1 : rest ? (i - singles < bulk ? 1 : 0) + (shares[i - singles] ?? 0) : 0;
    if (n) { add(t.pts, n); fieldWeights[t.e.id] = n; }
  });
  const last = pool2.at(-1);
  if (!rest && bulk && last) { add(last.pts, bulk); fieldWeights[last.e.id] = (fieldWeights[last.e.id] ?? 0) + bulk; }
  const top = pool2.slice(0, slots);
  const entries = [...owned, ...top.map((t) => t.e)];
  const payoutConfig = config ?? { totalTeams: fieldSize, entryFee: 49, poolPercent: 80, ...(firstPrize ? { firstPrize } : {}) };
  if (payoutConfig.totalTeams !== fieldSize) throw new Error("Prize configuration must match field size");
  const distribution = payoutDistribution(payoutConfig);
  const results: ContestResult[] = entries.map((e) => {
    const points = pointsFor(e), rank = rankInField(points, counts), tied = counts.get(points) ?? 1;
    const pot = distribution.tiers.reduce((sum, tier) => sum + Math.max(0, Math.min(rank + tied - 1, tier.to) - Math.max(rank, tier.from) + 1) * tier.amount, 0);
    return { entryId: e.id, points, rank, payout: Math.floor(pot * 100 / tied) / 100 };
  }).sort((a, b) => a.rank - b.rank);
  return { entries, results, fieldWeights, prize: inrLabel(distribution.pool), payoutConfig, simulation: { fieldSize, visibleSize: entries.length, scoreCounts: [...counts].sort(([a], [b]) => b - a), ...(firstPrize ? { firstPrize } : {}) } };
}
