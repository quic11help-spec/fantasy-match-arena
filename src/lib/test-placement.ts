import { validDreamTeam, type Contest, type ContestEntry, type ContestPlayer, type PlayerRole } from "./contest-model";
import { calculatedContest, defaultPayoutConfig, payoutDistribution } from "./winning-calculator";

/** Rank bands an admin can pick in a private test contest: each prize tier, plus "no winning" below the winners. */
export function placementOptions(contest: Contest) {
  const config = defaultPayoutConfig(contest);
  const d = payoutDistribution({ ...config, totalTeams: Math.max(config.totalTeams, contest.entries.length) });
  const bands = d.tiers.map((t) => ({ from: t.from, to: t.to, amount: t.amount }));
  const total = Math.max(config.totalTeams, contest.entries.length);
  if (d.winners < total) bands.push({ from: d.winners + 1, to: total, amount: 0 });
  return bands;
}

type Counts = Map<number, number>;
const COMBOS: Record<PlayerRole, number>[] = [
  { WK: 1, BAT: 4, AR: 3, BOWL: 3 }, { WK: 1, BAT: 3, AR: 3, BOWL: 4 }, { WK: 2, BAT: 4, AR: 2, BOWL: 3 },
  { WK: 1, BAT: 5, AR: 2, BOWL: 3 }, { WK: 1, BAT: 4, AR: 2, BOWL: 4 }, { WK: 1, BAT: 3, AR: 4, BOWL: 3 },
];

/** Higher-score count lookup with binary search over a descending score list. */
function ranker(counts: Counts) {
  const scores = [...counts.keys()].sort((a, b) => b - a);
  const above: number[] = [];
  let sum = 0;
  for (const s of scores) { above.push(sum); sum += counts.get(s) ?? 0; }
  return (pts: number) => {
    let lo = 0, hi = scores.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if ((scores[mid] ?? 0) > pts) lo = mid + 1; else hi = mid; }
    return 1 + (lo < scores.length ? (above[lo] ?? 0) : sum);
  };
}

function fieldCounts(contest: Contest, pointsOf: (e: ContestEntry) => number): Counts {
  const sim = contest.final_snapshot?.simulation;
  if (sim) return new Map(sim.scoreCounts);
  const counts: Counts = new Map();
  contest.entries.forEach((e) => { const p = pointsOf(e); counts.set(p, (counts.get(p) ?? 0) + 1); });
  return counts;
}

/** Swap one locked simulated entry so the preserved field size stays equal to total teams. */
function shiftField(counts: Counts, entries: ContestEntry[], pointsOf: (e: ContestEntry) => number, addPts: number | null, removePts: number | null) {
  if (addPts !== null) counts.set(addPts, (counts.get(addPts) ?? 0) + 1);
  if (removePts !== null) { const n = (counts.get(removePts) ?? 0) - 1; if (n > 0) counts.set(removePts, n); else counts.delete(removePts); }
  const visible = new Map<number, number>();
  entries.forEach((e) => { const p = pointsOf(e); visible.set(p, (visible.get(p) ?? 0) + 1); });
  const ordered = [...counts.keys()].sort((a, b) => a - b);
  if (addPts !== null) {
    const low = ordered.find((s) => (counts.get(s) ?? 0) > (visible.get(s) ?? 0) && s !== addPts) ?? ordered.find((s) => (counts.get(s) ?? 0) > (visible.get(s) ?? 0));
    if (low === undefined) throw new Error("No locked field entry left to replace");
    const n = (counts.get(low) ?? 0) - 1; if (n > 0) counts.set(low, n); else counts.delete(low);
  } else if (ordered[0] !== undefined) counts.set(ordered[0], (counts.get(ordered[0]) ?? 0) + 1);
}

export type PlaceInput = { userId?: string | undefined; user: string; count: number; from: number; to: number };

/** Private test only: adds teams whose real API points land in the chosen rank band, then recalculates every rank and payout.
 * Points always come from the finalized API snapshot; ranks are counted, never typed in. */
export function placeTeams(contest: Contest, input: PlaceInput, random: () => number = Math.random): Contest {
  const snap = contest.final_snapshot;
  if (!contest.private_testing || !snap?.points.length) throw new Error("Finalize this private match with API points first");
  if (!Number.isInteger(input.count) || input.count < 1 || input.count > 10) throw new Error("Choose 1–10 teams");
  if (!input.user.trim() || input.user.trim().length > 24) throw new Error("Choose a user");
  if (!Number.isInteger(input.from) || !Number.isInteger(input.to) || input.from < 1 || input.to < input.from) throw new Error("Choose a rank");
  const scoreMap = new Map(snap.points.map((p) => [p.name, p.pts]));
  const pointsOf = (e: ContestEntry) => e.players.reduce((s, p) => s + (scoreMap.get(p.name) ?? 0) * (p.id === e.captain ? 2 : p.id === e.viceCaptain ? 1.5 : 1), 0);
  const counts = fieldCounts(contest, pointsOf);
  const entries = [...contest.entries];
  const pool = [...new Map(entries.flatMap((e) => e.players).map((p) => [p.id, p])).values()].filter((p) => p.role && p.side && scoreMap.has(p.name));
  const byRole = new Map<PlayerRole, ContestPlayer[]>((["WK", "BAT", "AR", "BOWL"] as PlayerRole[]).map((r) => [r, pool.filter((p) => p.role === r)]));
  const pick = (role: PlayerRole, n: number) => {
    const list = [...(byRole.get(role) ?? [])];
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]] as [ContestPlayer, ContestPlayer]; }
    return list.length >= n ? list.slice(0, n) : null;
  };
  const mine = entries.filter((e) => (input.userId && e.userId === input.userId) || e.user === input.user.trim());
  let next = Math.max(0, ...mine.map((e) => Number(e.team.replace(/\D/g, "")) || 0)) + 1;
  const code = mine[0]?.code ?? Array.from({ length: 5 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(random() * 32)]).join("");
  for (let k = 0; k < input.count; k++) {
    const rankOf = ranker(counts);
    const fits = (pts: number) => { const r = rankOf(pts); return r >= input.from && r <= input.to; };
    let found: Pick<ContestEntry, "players" | "captain" | "viceCaptain"> | null = null;
    let best: { team: Pick<ContestEntry, "players" | "captain" | "viceCaptain">; pts: number } | null = null;
    const consider = (t: Pick<ContestEntry, "players" | "captain" | "viceCaptain">) => { const pts = pointsOf({ id: "", user: "", code: "", team: "", ...t }); if (!best || pts > best.pts) best = { team: t, pts }; };
    entries.forEach((e) => { if (e.players.length === 11) consider(e); });
    const copy = entries.filter((e) => e.players.length === 11 && fits(pointsOf(e)));
    if (copy.length) { const e = copy[Math.floor(random() * copy.length)]!; found = { players: e.players, captain: e.captain, viceCaptain: e.viceCaptain }; }
    for (let attempt = 0; !found && attempt < 40000; attempt++) {
      const combo = COMBOS[attempt % COMBOS.length]!;
      const parts = (Object.keys(combo) as PlayerRole[]).map((r) => pick(r, combo[r]));
      if (parts.some((p) => !p)) continue;
      const players = parts.flat() as ContestPlayer[];
      if (!validDreamTeam(players)) continue;
      const ci = Math.floor(random() * 11), vi = (ci + 1 + Math.floor(random() * 10)) % 11;
      const candidate = { id: "", user: "", code: "", team: "", players, captain: players[ci]!.id, viceCaptain: players[vi]!.id };
      consider(candidate);
      if (fits(pointsOf(candidate))) found = { players, captain: candidate.captain, viceCaptain: candidate.viceCaptain };
    }
    const top = best as { team: Pick<ContestEntry, "players" | "captain" | "viceCaptain">; pts: number } | null;
    if (!found && snap.simulation && top && rankOf(top.pts) > input.from) {
      // Push simulated competitors (never saved/owned teams) below the placed team so it lands exactly at the chosen rank.
      demoteSimulated(counts, entries, pointsOf, top.pts, input.from - 1 + k);
      found = top.team;
    }
    if (found && snap.simulation && input.from === input.to) demoteSimulated(counts, entries, pointsOf, pointsOf({ id: "", user: "", code: "", team: "", ...found }), input.from - 1 + k);
    if (!found) throw new Error(`No team with real API points reaches rank #${input.from.toLocaleString("en-IN")}${input.to > input.from ? `–${input.to.toLocaleString("en-IN")}` : ""}. Choose another rank`);
    const entry: ContestEntry = { id: crypto.randomUUID(), ...(input.userId ? { userId: input.userId } : {}), user: input.user.trim(), code, team: `T${next++}`, ...found };
    if (snap.simulation) shiftField(counts, entries, pointsOf, pointsOf(entry), null);
    else counts.set(pointsOf(entry), (counts.get(pointsOf(entry)) ?? 0) + 1);
    entries.unshift(entry);
  }
  return recalculated(contest, entries, counts);
}

const isSimulated = (e: ContestEntry) => !e.userId && e.id.startsWith("mega-");

/** Moves simulated entries scoring at or above `pts` to the lowest field score until only `keep` entries remain there. */
function demoteSimulated(counts: Counts, entries: ContestEntry[], pointsOf: (e: ContestEntry) => number, pts: number, keep: number) {
  const protectedAbove = entries.filter((e) => !isSimulated(e) && pointsOf(e) >= pts).length;
  if (protectedAbove > keep) throw new Error(`Saved teams already hold ranks above #${(keep + 1).toLocaleString("en-IN")}. Choose a lower rank`);
  let excess = [...counts].filter(([s]) => s >= pts).reduce((a, [, n]) => a + n, 0) - keep;
  if (excess <= 0) return;
  const lowest = Math.min(...counts.keys());
  const moved = excess;
  const visibleSim = new Map<number, number>();
  entries.forEach((e) => { if (isSimulated(e)) { const p = pointsOf(e); visibleSim.set(p, (visibleSim.get(p) ?? 0) + 1); } });
  const protectedAt = new Map<number, number>();
  entries.forEach((e) => { if (!isSimulated(e)) { const p = pointsOf(e); protectedAt.set(p, (protectedAt.get(p) ?? 0) + 1); } });
  // Remove from the buckets nearest the placed score first so lower rank order is preserved.
  for (const s of [...counts.keys()].filter((s) => s >= pts).sort((a, b) => a - b)) {
    if (!excess) break;
    const free = (counts.get(s) ?? 0) - (protectedAt.get(s) ?? 0);
    const take = Math.min(free, excess);
    if (take <= 0) continue;
    const left = (counts.get(s) ?? 0) - take;
    if (left > 0) counts.set(s, left); else counts.delete(s);
    excess -= take;
    let drop = Math.max(0, (visibleSim.get(s) ?? 0) - (left - (protectedAt.get(s) ?? 0)));
    for (let i = entries.length - 1; drop > 0 && i >= 0; i--) if (isSimulated(entries[i]!) && pointsOf(entries[i]!) === s) { entries.splice(i, 1); drop--; }
  }
  const target = lowest < pts ? lowest : Math.min(...[...counts.keys()]);
  counts.set(target, (counts.get(target) ?? 0) + moved);
}

/** Private test only: removes one saved team and recalculates the field. */
export function removeTeam(contest: Contest, entryId: string): Contest {
  const snap = contest.final_snapshot;
  if (!contest.private_testing || !snap?.points.length) throw new Error("Finalize this private match with API points first");
  const target = contest.entries.find((e) => e.id === entryId);
  if (!target) throw new Error("Team not found");
  const scoreMap = new Map(snap.points.map((p) => [p.name, p.pts]));
  const pointsOf = (e: ContestEntry) => e.players.reduce((s, p) => s + (scoreMap.get(p.name) ?? 0) * (p.id === e.captain ? 2 : p.id === e.viceCaptain ? 1.5 : 1), 0);
  const counts = fieldCounts(contest, pointsOf);
  const entries = contest.entries.filter((e) => e.id !== entryId);
  if (snap.simulation) shiftField(counts, entries, pointsOf, null, pointsOf(target));
  else { const n = (counts.get(pointsOf(target)) ?? 1) - 1; if (n > 0) counts.set(pointsOf(target), n); else counts.delete(pointsOf(target)); }
  return recalculated(contest, entries, counts);
}

function recalculated(contest: Contest, entries: ContestEntry[], counts: Counts): Contest {
  const snap = contest.final_snapshot!;
  const config = defaultPayoutConfig(contest);
  const simulation = snap.simulation ? { ...snap.simulation, visibleSize: entries.length, scoreCounts: [...counts].sort(([a], [b]) => b - a) as [number, number][] } : undefined;
  const totalTeams = simulation ? simulation.fieldSize : Math.max(config.totalTeams, entries.length);
  const next: Contest = { ...contest, entries, total_spots: Math.max(contest.total_spots, totalTeams), final_snapshot: { ...snap, ...(simulation ? { simulation } : {}) } };
  const calc = calculatedContest(next, { ...config, totalTeams });
  return { ...next, final_snapshot: { ...next.final_snapshot!, results: [...calc.results].sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0)) } };
}
