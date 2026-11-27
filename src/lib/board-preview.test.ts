import { expect, it } from "vitest";
import { boardTopTeams } from "./team-access";
import { ownsBoardPreview } from "./board-fill";
import { myContestCards } from "./my-contests";
import { buildPrivateMega } from "./private-mega";
import { contestResults, joinedContestSize, type Contest } from "./contest-model";
import { privateFieldPage } from "./private-field";

const pool = ["WK", "WK", ...Array(8).fill("BAT"), ...Array(6).fill("AR"), ...Array(6).fill("BOWL")].map((role, i) => ({ id: `p${i}`, name: `Player ${i}`, role, side: i % 2 ? "IND" : "NZ" })) as Parameters<typeof buildPrivateMega>[1];
const scores = pool.map(p => ({ name: p.name, pts: 4 }));
const preview = buildPrivateMega([], pool, scores, 380103, 200, undefined, { totalTeams: 380103, entryFee: 49, poolPercent: 80, fixedPool: 14900000 }, 200, 20);
const contest = { id: "private", private_testing: true, total_spots: 380103, entries: preview.entries, final_snapshot: null, finalized_at: null, provider_id: "provider", prize: "₹1.49 Crores", match: { id: "provider", a: { code: "NZ" }, b: { code: "IND" }, day: "7 Nov", time: "Live" }, payout_config: { ...preview.payoutConfig, privateFieldWeights: preview.fieldWeights, board: { openLimit: 20, ownerPreview: "owner" } } } as unknown as Contest;
it("exposes exactly 20 representatives even when the full field ties", () => {
  expect(boardTopTeams(contestResults(contest, scores))).toHaveLength(20);
});
it("fills all 380103 spots at ₹49 without creating real users", () => {
  expect(joinedContestSize(contest)).toBe(380103);
  expect(preview.payoutConfig.entryFee).toBe(49);
  expect(preview.entries.some(e => e.userId)).toBe(false);
});
it("includes lower tied names without exposing their rosters", () => {
  const rows = [...privateFieldPage(contest, scores, 0), ...privateFieldPage(contest, scores, 100)];
  expect(rows).toHaveLength(200);
  expect(new Set(rows.map(row => row.id)).size).toBe(200);
  expect(rows[0]?.rank).toBe(1);
  expect(rows.every(row => row.points === 50)).toBe(true);
  expect(rows.some(row => "players" in row)).toBe(false);
});
it("shows the live board card only to its owner without a paid entry", () => {
  expect(ownsBoardPreview(contest, "owner")).toBe(true);
  expect(myContestCards([contest], "owner")[0]?.stage).toBe("Live");
  expect(myContestCards([contest], "other")).toEqual([]);
  expect(myContestCards([contest], "owner")[0]?.won).toBeUndefined();
});