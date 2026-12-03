import { describe, expect, it } from "vitest";
import {
  PRSWBHW03_LIVE,
  PRSWBHW03_TEAM,
  PRSWBHW03_TICK_ANCHOR,
  prswBhw03Entries,
  prswBhw03Prize,
  prswBhw03Results,
} from "./prswbhw03-live-reference";

describe("PS-W vs BH-W 3 Dec live reference (account 8760992146)", () => {
  it("places 8760992146 (78090510) at sole rank #1 with full 11-player team and ₹16.08 Lakhs", () => {
    const entries = prswBhw03Entries();
    expect(entries).toHaveLength(400);
    expect(entries[0]).toMatchObject({
      id: "prswbhw03-0",
      userId: PRSWBHW03_LIVE.viewerId,
      user: "78090510",
      team: "T1",
      captain: "9bdb82f2-b7bd-4506-b18d-c26bd37d9b33",
      viceCaptain: "94883e5a-39a6-4e40-83cf-e244dcd97ed0",
    });
    expect(entries[0]!.players).toHaveLength(11);
    expect(entries.filter((e) => e.userId)).toHaveLength(1);

    const r = prswBhw03Results({ id: PRSWBHW03_LIVE.id }, [], [], PRSWBHW03_TICK_ANCHOR);
    expect(r[0]).toEqual({ entryId: "prswbhw03-0", points: 880, rank: 1, payout: 1608000 });
    expect(r.slice(1, 5).map((x) => x.rank)).toEqual([2, 2, 2, 2]);
    expect(r[1]!.payout).toBe(217500); // (450000 + 250000 + 120000 + 50000) / 4
  });

  it("uses live API player points when available while keeping viewer sole #1", () => {
    const scores = PRSWBHW03_TEAM.map((p) => ({ name: p.name, pts: 50 }));
    // 9 * 50 + 100 (C) + 75 (VC) = 625
    const r = prswBhw03Results({ id: PRSWBHW03_LIVE.id }, [], scores);
    expect(r[0]).toEqual({ entryId: "prswbhw03-0", points: 625, rank: 1, payout: 1608000 });
    expect(r[1]!.points).toBe(611);
  });

  it("matches screenshot prize ladder", () => {
    expect([1, 2, 3, 4, 41, 60, 61, 86, 116, 166, 317, 32402].map(prswBhw03Prize)).toEqual([
      1608000, 450000, 250000, 120000, 500, 500, 400, 300, 200, 100, 60, 49,
    ]);
  });

  it("leaves other contests untouched", () => {
    expect(prswBhw03Results({ id: "other" }, [])).toEqual([]);
  });
});