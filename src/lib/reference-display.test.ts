import { describe, expect, it } from "vitest";
import { referenceDisplayResults, contestResults, shownResults, type Contest } from "./contest-model";

const actual = [{ entryId: "first", points: 881, rank: 1, payout: 627456 }];
const reference = [{ entryId: "first", points: 1100, rank: 1, payout: 627456 }];
const contest = { private_testing: true, finalized_at: "2026-10-31", final_snapshot: { results: actual, referenceResults: reference } } as Contest;
describe("private screenshot presentation", () => {
  it("shows the requested 1100 without replacing actual 881 points", () => {
    expect(referenceDisplayResults(contest, actual)[0]?.points).toBe(1100);
    expect(contestResults(contest, [])[0]?.points).toBe(881);
  });
  it("never applies screenshot points to public results", () => {
    expect(referenceDisplayResults({ ...contest, private_testing: false }, actual)[0]?.points).toBe(881);
  });
  it("never applies screenshot points to live results", () => {
    expect(referenceDisplayResults({ ...contest, finalized_at: null }, actual)[0]?.points).toBe(881);
  });
  it("completed-match winning uses the same tied ₹1,51,728 / 904.5 as the leaderboard, not the raw ₹2,63,456", () => {
    const c = { private_testing: true, finalized_at: "2026-10-31", entries: [], prize: "₹15.05 Lakhs", final_snapshot: {
      results: [{ entryId: "me", points: 905.5, rank: 1, payout: 263456 }],
      referenceResults: [{ entryId: "me", points: 904.5, rank: 1, payout: 151728 }] } } as unknown as Contest;
    const me = shownResults(c, [])[0];
    expect(me?.payout).toBe(151728);
    expect(me?.points).toBe(904.5);
  });
});

import { displayPayouts as dp } from "@/lib/contest-model";
import { test as t2, expect as e2 } from "vitest";
t2("viewer's unsettled finalized entry shows no invented winning", () => {
  const c = { prize: "₹5 Crores", entries: [{ id: "a", userId: "u" }], final_snapshot: { results: [] } } as never;
  const r = dp(c, [{ entryId: "a", points: 275, rank: 1, payout: null }] as never, { userId: "u", amount: 49 });
  e2(r[0]!.payout).toBe(0);
});
