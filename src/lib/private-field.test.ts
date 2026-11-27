import { expect, it } from "vitest";
import { buildPrivateMega } from "./private-mega";
import { contestResults, joinedContestSize, type Contest } from "./contest-model";
import { privateFieldPage } from "./private-field";
import { canOpenRankedTeam } from "./team-access";

const roles = ["WK", "WK", ...Array(8).fill("BAT"), ...Array(6).fill("AR"), ...Array(6).fill("BOWL")] as const;
const pool = roles.map((role, i) => ({ id: `p${i}`, name: `Player ${i}`, role, side: i % 2 ? "IND" : "NZ" }));
const scores = pool.map((p, i) => ({ name: p.name, pts: i * i + 3 }));
const preview = buildPrivateMega([], pool, scores, 600000, 200, undefined, { totalTeams: 600000, entryFee: 49, poolPercent: 80 }, 200, 30);
const contest = { private_testing: true, total_spots: 600000, entries: preview.entries, final_snapshot: null, payout_config: { ...preview.payoutConfig, privateFieldWeights: preview.fieldWeights } } as Contest;
it("fills a private six-lakh field at 49 without six-lakh rosters", () => {
  expect(joinedContestSize(contest)).toBe(600000);
  expect(preview.payoutConfig.entryFee).toBe(49);
  expect(Object.values(preview.fieldWeights).reduce((a, b) => a + b, 0)).toBe(600000);
  expect(preview.entries.length).toBe(200);
});
it("live field ranks use all entries and change with API scores", () => {
  expect(contestResults(contest, scores)).toEqual(preview.results.map((r) => ({ ...r, payout: null })));
  const changed = scores.map((s) => ({ ...s, pts: 0 }));
  expect(contestResults(contest, changed).every((r) => r.rank === 1 && r.points === 0)).toBe(true);
});
it("pages distinct locked names after rank 30 without inventing points", () => {
  const a = privateFieldPage(contest, scores, 0);
  const b = privateFieldPage(contest, scores, 100);
  expect(a.length).toBe(100);
  expect(b.length).toBe(100);
  expect(new Set([...a, ...b].map((r) => r.user)).size).toBe(200);
  expect([...a, ...b].every((r) => !canOpenRankedTeam(r.rank))).toBe(true);
  expect(a.every((r) => preview.simulation.scoreCounts.some(([s]) => s === r.points))).toBe(true);
});
it("never exposes generated names on public contests", () => {
  expect(privateFieldPage({ ...contest, private_testing: false }, scores, 0)).toEqual([]);
});
it("partial API points cannot claim full-field ranks", () => {
  expect(contestResults(contest, scores.slice(1)).every((r) => r.rank === null)).toBe(true);
  expect(privateFieldPage(contest, scores.slice(1), 0)).toEqual([]);
});
it("uses saved elevens when provider side metadata is unavailable", () => {
  const template = preview.entries[0];
  if (!template) throw new Error("Missing test team");
  const result = buildPrivateMega([], pool, scores, 95120, 200, undefined, { totalTeams: 95120, entryFee: 49, poolPercent: 80 }, 200, 30, [template]);
  expect(result.simulation.scoreCounts.reduce((sum, [, n]) => sum + n, 0)).toBe(95120);
  expect(result.entries.every((e) => e.players.map((p) => p.id).join() === template.players.map((p) => p.id).join())).toBe(true);
});