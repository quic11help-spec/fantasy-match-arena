import { describe, expect, it } from "vitest";
import { prizeShare, withEstimatedPoints } from "./prize-points-estimate";
describe("prize points estimate", () => {
  it("uses original ratios", () => { expect(prizeShare(1)).toBe(0.71); expect(prizeShare(0)).toBe(0); });
  it("fills ₹49 winners from the top score and keeps known points", () => {
    const rows = [{ entryId: "t4", points: 925.5, payout: 484550.4 }, { entryId: "t1", points: null, payout: 49 }, { entryId: "t2", points: null, payout: 49 }, { entryId: "x", points: null, payout: 0 }];
    const out = withEstimatedPoints(rows, rows, 49);
    expect(out[0]!.points).toBe(925.5);
    expect(out[1]!.points).toBe(657);
    expect(out[2]!.points).toBe(655.5);
    expect(out[3]!.points).toBeNull();
  });
  it("reuses a known score for the same payout", () => {
    const rows = [{ entryId: "a", points: 900, payout: 1000 }, { entryId: "b", points: 700, payout: 49 }, { entryId: "c", points: null, payout: 49 }];
    expect(withEstimatedPoints(rows, rows, 49)[2]!.points).toBe(700);
  });
});

describe("estimated rank", () => {
  it("places estimated ₹49 teams inside the ₹49 band, higher points ranked better; known ranks unchanged", () => {
    const rows = [
      { entryId: "a", points: 925.5, payout: 484550, rank: 1 },
      { entryId: "b", points: null, payout: 49, rank: null },
      { entryId: "c", points: null, payout: 49, rank: null },
    ];
    const tiers = [{ from: 1, to: 1, amount: 484550 }, { from: 12126, to: 42618, amount: 49 }];
    const out = withEstimatedPoints(rows, rows, 49, tiers);
    expect(out[0]!.rank).toBe(1);
    expect(out[1]!.rank).toBeGreaterThanOrEqual(12126);
    expect(out[2]!.rank).toBeLessThanOrEqual(42618);
    expect(out[1]!.rank!).toBeLessThan(out[2]!.rank!);
  });
});
