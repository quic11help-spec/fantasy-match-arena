import { contestResults, type Contest, type PlayerScore } from "./contest-model";
import { boardOpenLimit } from "./board-fill";
import { boardTopTeams } from "./team-access";

/** Compact private field readback; positions are not user accounts or invented scores. */
export function privateFieldPage(contest: Contest, scores: PlayerScore[], offset: number, limit = 100) {
  if (!contest.private_testing || offset < 0 || !Number.isSafeInteger(offset)) return [];
  const results = contestResults(contest, scores);
  const counts = new Map<number, number>(contest.final_snapshot?.simulation?.scoreCounts ?? []);
  if (!counts.size && contest.payout_config?.privateFieldWeights) {
    if (results.some((r) => r.rank === null)) return [];
    results.forEach((r) => { if (r.points !== null) counts.set(r.points, (counts.get(r.points) ?? 0) + (contest.payout_config?.privateFieldWeights?.[r.entryId] ?? 0)); });
  }
  const represented = new Map<number, number>();
  const limited = boardOpenLimit(contest);
  (limited ? boardTopTeams(results) : results).forEach((r) => { if (r.points !== null) represented.set(r.points, (represented.get(r.points) ?? 0) + 1); });
  const rows: { id: string; user: string; points: number; rank: number }[] = [];
  let rank = 1, skipped = 0;
  for (const [points, count] of [...counts].sort(([a], [b]) => b - a)) {
    const hidden = Math.max(0, count - (represented.get(points) ?? 0));
    if (limited || rank > 20) {
      const start = Math.max(0, offset - skipped);
      for (let i = start; i < hidden && rows.length < Math.min(100, limit); i++) {
        const position = rank + (represented.get(points) ?? 0) + i;
        rows.push({ id: `locked-${position}`, user: `User${10000000 + position}`, points, rank });
      }
      skipped += hidden;
    }
    rank += count;
    if (rows.length >= Math.min(100, limit)) break;
  }
  return rows;
}