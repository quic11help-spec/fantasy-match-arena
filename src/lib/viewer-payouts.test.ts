import { describe, expect, it } from "vitest";
import { contestResults, shownResults, type Contest } from "./contest-model";
import { myContestCards } from "./my-contests";
import { SSW_REFERENCE, SSW_OWNER_PAYOUTS, SSW_OWNER_WINNING, sswEntries, sswResults } from "./ssw-reference";
import { UAB_REFERENCE, UAB_OWNER_PAYOUTS, uabEntries, uabResults } from './uab-reference';

const contest = {
  id: "bir-jan", private_testing: false, finalized_at: "2026-11-03",
  match: { id: "bir-jan", a: { code: "BIR" }, b: { code: "JAN" }, day: "3 Nov", time: "Completed" },
  entries: [{ id: "t2", userId: "owner", team: "T2" }, { id: "t1", userId: "owner", team: "T1" }],
  prize: "₹60 Lakhs",
  final_snapshot: {
    points: [], results: [{ entryId: "t2", points: 635.5, rank: 1, payout: 600000 }, { entryId: "t1", points: 627.5, rank: 2, payout: 270000 }],
    presentationPayouts: { owner: { t2: 49, t1: 0 } },
  },
} as unknown as Contest;

it("ST-W–SS-W owner correction shows ₹60 total without changing frozen ranks or other viewers", () => {
  const corrected = {
    ...contest, id: SSW_REFERENCE.id, private_testing: true,
    entries: sswEntries("owner"),
    final_snapshot: {
      points: [], results: sswResults(), referenceResults: sswResults(),
      presentationPayouts: { owner: { "owner-ssw-rank-0": 0, "owner-ssw-rank-1": 60, "owner-ssw-t1": 0 } },
    },
  } as unknown as Contest;
  const ownIds = new Set(corrected.entries.filter(e => e.userId === "owner").map(e => e.id));
  const displayed = shownResults(corrected, [], { userId: "owner" });
  expect(displayed.filter(r => ownIds.has(r.entryId)).reduce((sum, r) => sum + (r.payout ?? 0), 0)).toBe(60);
  expect(myContestCards([corrected], "owner")[0]?.won).toBe("₹60");
  expect(displayed.find(r => r.entryId === "owner-ssw-rank-1")?.rank).toBe(2);
  expect(shownResults(corrected, [], { userId: "other" }).find(r => r.entryId === "owner-ssw-rank-1")?.payout).toBe(100000);
  expect(contestResults(corrected, []).find(r => r.entryId === "owner-ssw-rank-1")?.payout).toBe(100000);
});

it("current ST-W–SS-W owner has three teams: T3 rank 2 ₹100000, T1 ₹60 and T2 ₹49", () => {
  const current = { ...contest, id: SSW_REFERENCE.id, private_testing: true, entries: sswEntries('owner'),
    final_snapshot: { points: [], results: sswResults(), referenceResults: sswResults(), presentationPayouts: { owner: SSW_OWNER_PAYOUTS } },
  } as unknown as Contest;
  const displayed = shownResults(current, [], { userId: 'owner' });
  expect(displayed.find(r => r.entryId === 'owner-ssw-rank-1')).toMatchObject({ rank: 2, points: 1165, payout: 100000 });
  expect(displayed.find(r => r.entryId === 'owner-ssw-t1')?.payout).toBe(60);
  expect(displayed.find(r => r.entryId === 'owner-ssw-rank-0')?.payout).toBe(49);
  expect(SSW_OWNER_WINNING).toBe(100109);
  expect(myContestCards([current], 'owner')[0]?.won).toBe('₹1,00,109');
});

describe("BIR–JAN owner display correction", () => {
  it("shows exactly ₹49 total on Completed and joined cards, not ₹49 per team", () => {
    expect(shownResults(contest, [], { userId: "owner" }).reduce((sum, row) => sum + (row.payout ?? 0), 0)).toBe(49);
    expect(myContestCards([contest], "owner")[0]?.won).toBe("₹49");
  });
  it("preserves frozen ₹8,70,000 settlement results and other viewers", () => {
    expect(contestResults(contest, []).map(row => row.payout)).toEqual([600000, 270000]);
    expect(shownResults(contest, [], { userId: "other" }).map(row => row.payout)).toEqual([600000, 270000]);
  });
});

it('UAB owner shows only ₹55060 across two teams while frozen payouts stay zero',()=>{
  const results=uabResults();
  const current={...contest,id:UAB_REFERENCE.id,private_testing:true,entries:uabEntries('owner'),final_snapshot:{points:[],results:results.map(r=>({...r,payout:0})),referenceResults:results,presentationPayouts:{owner:UAB_OWNER_PAYOUTS}}} as unknown as Contest;
  expect(myContestCards([current],'owner')[0]?.won).toBe('₹55,060');
  expect(shownResults(current,[],{userId:'owner'}).find(r=>r.entryId==='owner-uab-rank-1')).toMatchObject({points:1078.5,rank:2,payout:55000});
  expect(current.final_snapshot?.results.every(r=>r.payout===0)).toBe(true);
});