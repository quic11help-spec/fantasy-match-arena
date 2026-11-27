import type { ContestPlayer, PlayerScore } from "./contest-model";

/** Credit steps used when a saved roster carries no provider credits; tops out at 9.5 because 10 credits is never shown. */
const CREDIT_STEPS = [7, 7.5, 8, 8.5, 9, 9.5];

const hash = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

/** Pre-match credits per player id: saved provider credits first, else a stable per-team random credit (seeded by the team/entry id) so Credits Left differs for every team, kept below 100. */
export function teamCredits(players: ContestPlayer[], _scores: PlayerScore[] = [], seed = ""): Record<string, number> {
  const out: Record<string, number> = {};
  if (players.length && players.every((p) => Number.isFinite(p.credits))) {
    for (const p of players) out[p.id] = p.credits!;
    return out;
  }
  for (const p of players) out[p.id] = Number.isFinite(p.credits) ? p.credits! : CREDIT_STEPS[hash(`${seed}|${p.id}`) % CREDIT_STEPS.length]!;
  let total = Object.values(out).reduce((a, b) => a + b, 0);
  const ids = players.map((p) => p.id);
  while (total > 100) { const top = ids.reduce((a, b) => (out[b]! > out[a]! ? b : a)); out[top] = out[top]! - 0.5; total -= 0.5; }
  return out;
}
