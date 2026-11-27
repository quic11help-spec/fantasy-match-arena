import { describe, expect, it } from "vitest";
import { completedMatch } from "./completed-match";
import type { Match } from "@/components/come/MatchCard";
import { payoutDistribution, payoutAtRank } from "./winning-calculator";

describe("AS-W MS-W completed reference", () => {
  it("stores final innings against the correct team", () => {
    const match = { id: "match", a: { name: "Adelaide Strikers Women", code: "AS-W" }, b: { name: "Melbourne Stars Women", code: "MS-W" }, time: "Live" } as Match;
    const final = completedMatch(match, { status: "AS-W beat MS-W by 21 runs", score: [
      { inning: "Melbourne Stars Women Inning 1", r: 164, w: 7, o: 20 },
      { inning: "Adelaide Strikers Women Inning 1", r: 185, w: 2, o: 20 },
    ] });
    expect(final.score).toEqual({ a: "185/2 (20.0)", b: "164/7 (20.0)" });
    expect(final.time).toBe("Completed");
  });
  it("preserves the screenshot prizes and exact pool for 98,645 entries", () => {
    const result = payoutDistribution({ totalTeams: 98645, entryFee: 49, poolPercent: 80, fixedPool: 3911000, topPrizes: [627456, 150000, 80000, 50000, 25000, 15000, 10000, 7500, 5500, 4500] });
    expect(result.pool).toBe(3911000);
    expect([1, 2, 3, 4, 5, 6].map((rank) => payoutAtRank(result.tiers, rank))).toEqual([627456, 150000, 80000, 50000, 25000, 15000]);
    expect(result.tiers.reduce((sum, tier) => sum + (tier.to - tier.from + 1) * tier.amount, 0)).toBe(3911000);
  });
});