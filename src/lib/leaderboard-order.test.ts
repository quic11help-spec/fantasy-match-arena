import { expect, it } from "vitest";
import { viewerFirstRows, mergedBoardRows } from "./leaderboard-order";
it("pins the yellow own team without replacing its real rank", () => {
  const rows = [{ entryId: "other", rank: 1, points: 340, payout: 100 }, { entryId: "mine", rank: 2, points: 330, payout: 50 }];
  expect(viewerFirstRows(rows, new Set(["mine"]))[0]).toEqual({ entryId: "mine", rank: 2, points: 330, payout: 50 });
  expect(rows[0]?.entryId).toBe("other");
});
it('preserves screenshot ties at ranks 4 and 6 instead of numbering them 5 and 7',()=>{
  const teams=[4,4,6,6,8].map((rank,i)=>({entryId:`r${i}`,rank,points:979-i,payout:30000}));
  expect(mergedBoardRows(teams,[],new Set(),false,true).map(r=>r.row.rank)).toEqual([4,4,6,6,8]);
});