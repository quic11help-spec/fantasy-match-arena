import { describe, it, expect } from "vitest";
import { uttyls15Results, uttyls15Entries, uttyls15Prize, UTTYLS15_LIVE, UTTYLS15_TICK_ANCHOR, UTTYLS15_TICK_MS } from "./uttyls15-live-reference";
describe("UTT–YLS 15 Nov live board (7489054877)", () => {
  const r = uttyls15Results({ id: UTTYLS15_LIVE.id }, [], UTTYLS15_TICK_ANCHOR);
  it("User562100nQ T1 is rank 1 with ₹3,83,072", () => {
    expect(r[0]).toEqual({ entryId: "uttyls15-0", points: 972, rank: 1, payout: 383072 });
    expect(uttyls15Entries()[0]).toMatchObject({ user: "User562100nQ", code: "M9H3X", team: "T1", userId: UTTYLS15_LIVE.viewerId });
    expect(uttyls15Entries().filter((e) => e.userId)).toHaveLength(1);
  });
  it("400 rows, ties share rank and split prizes", () => {
    expect(r).toHaveLength(400);
    expect(r.slice(1, 5).map((x) => [x.points, x.rank, x.payout])).toEqual([[953, 2, 59000], [953, 2, 59000], [953, 2, 59000], [947, 5, 12500]]);
    expect(r.slice(10, 12).map((x) => [x.rank, x.payout])).toEqual([[11, 775], [11, 775]]);
    for (let i = 1; i < r.length; i++) expect(r[i]!.points).toBeLessThanOrEqual(r[i - 1]!.points ?? 0);
  });
  it("prize ladder matches the screenshot", () => {
    expect([2, 3, 4, 5, 6, 7, 11, 29, 37, 46, 56, 106, 200, 201, 7200, 7201].map(uttyls15Prize))
      .toEqual([100000, 55000, 22000, 12500, 12500, 8000, 800, 500, 400, 300, 200, 100, 100, 60, 60, 49]);
  });
  it("ranks 12–28 step down between ₹800 and ₹500", () => {
    expect([12, 15, 16, 21, 22, 28].map(uttyls15Prize)).toEqual([750, 750, 700, 700, 600, 600]);
  });
  it("points tick, rank and winning stay", () => {
    const later = uttyls15Results({ id: UTTYLS15_LIVE.id }, [], UTTYLS15_TICK_ANCHOR + 4 * UTTYLS15_TICK_MS);
    expect(later[0]).toEqual({ entryId: "uttyls15-0", points: 974, rank: 1, payout: 383072 });
  });
  it("other contests unchanged", () => { expect(uttyls15Results({ id: "x" }, [])).toEqual([]); });
});
