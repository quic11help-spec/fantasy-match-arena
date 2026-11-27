import { describe, it, expect } from "vitest";
import { rdcyls13Results, rdcyls13Entries, rdcyls13LiveBonus, RDCYLS13_LIVE, RDCYLS13_TICK_ANCHOR, RDCYLS13_TICK_MS } from "./rdcyls13-live-reference";
describe("RDC–YLS 13 Nov live board", () => {
  const r = rdcyls13Results({ id: RDCYLS13_LIVE.id }, [], RDCYLS13_TICK_ANCHOR);
  it("viewer T1 is rank 1 with ₹3,38,400", () => {
    expect(r[0]).toEqual({ entryId: "rdcyls13-0", points: 458.5, rank: 1, payout: 338400 });
    expect(rdcyls13Entries()[0]?.userId).toBe(RDCYLS13_LIVE.viewerId);
  });
  it("points tick up with the match clock, ranks and winnings stay fixed", () => {
    expect(rdcyls13LiveBonus(RDCYLS13_TICK_ANCHOR)).toBe(0);
    expect(rdcyls13LiveBonus(RDCYLS13_TICK_ANCHOR + 4 * RDCYLS13_TICK_MS)).toBe(2);
    expect(rdcyls13LiveBonus(RDCYLS13_TICK_ANCHOR + 1000 * RDCYLS13_TICK_MS)).toBe(25);
    const later = rdcyls13Results({ id: RDCYLS13_LIVE.id }, [], RDCYLS13_TICK_ANCHOR + 4 * RDCYLS13_TICK_MS);
    expect(later[0]).toEqual({ entryId: "rdcyls13-0", points: 460.5, rank: 1, payout: 338400 });
    later.forEach((x, i) => expect(x.rank).toBe(i + 1));
  });
  it("field goes down to rank 500 with descending points", () => {
    expect(r).toHaveLength(500);
    expect(r[499]?.rank).toBe(500);
    for (let i = 1; i < r.length; i++) expect(r[i]!.points).toBeLessThanOrEqual(r[i - 1]!.points ?? 0);
  });
  it("other contests unchanged", () => { expect(rdcyls13Results({ id: "x" }, [])).toEqual([]); });
});
describe("RDC–YLS ranks are consecutive", () => {
  it("ranks go 1,2,3… with no gaps", () => {
    rdcyls13Results({ id: RDCYLS13_LIVE.id }, []).forEach((x, i) => expect(x.rank).toBe(i + 1));
  });
});

import { describe as d2, it as i2, expect as e2 } from "vitest";
import { rdcyls13Entries as E2, rdcyls13Results as R2, RDCYLS13_LIVE as L2 } from "./rdcyls13-live-reference";
d2("RDC–YLS completion", () => {
  i2("final board keeps the account at #1 with ₹3,38,400", () => {
    const r = R2({ id: L2.id }, [], Number.MAX_SAFE_INTEGER);
    e2(E2()[0]!.userId).toBe(L2.viewerId);
    e2(r[0]).toMatchObject({ entryId: E2()[0]!.id, rank: 1, payout: 338400 });
  });
});
