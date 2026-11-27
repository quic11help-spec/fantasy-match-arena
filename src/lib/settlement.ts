import type { Contest } from "./contest-model";
import type { Match } from "@/components/come/MatchCard";

export type Settlement = {
  userId: string;
  amount: number;
  teams: number;
  contests: number;
  match: Match;
};

/** Frozen results only; presentation payouts and synthetic accounts never enter settlement. */
export function matchSettlements(contests: Contest[]): Settlement[] {
  const byUser = new Map<string, Settlement>();
  for (const c of contests) {
    if (c.payout_config?.privateFieldWeights || c.final_snapshot?.simulation) continue;
    const seen = new Set<string>();
    for (const e of c.entries) {
      if (!e.userId || e.id.startsWith("mega-")) continue;
      const current = byUser.get(e.userId) ?? {
        userId: e.userId,
        amount: 0,
        teams: 0,
        contests: 0,
        match: c.match,
      };
      current.teams += 1;
      if (!seen.has(e.userId)) {
        current.contests += 1;
        seen.add(e.userId);
      }
      current.amount += c.final_snapshot?.results.find((r) => r.entryId === e.id)?.payout ?? 0;
      byUser.set(e.userId, current);
    }
  }
  return [...byUser.values()].map((row) => ({
    ...row,
    amount: Math.round(row.amount * 100) / 100,
    contests: Math.min(row.contests, 20),
  }));
}

/** Execute each repeat-safe credit; callers keep the match pending on any returned error. */
export async function settleMatch(
  contests: Contest[],
  credit: (row: Settlement) => PromiseLike<{ error: unknown }>,
) {
  for (const row of matchSettlements(contests)) {
    const result = await credit(row);
    if (result.error) throw new Error("Winning credit is pending. Please retry.");
  }
}
