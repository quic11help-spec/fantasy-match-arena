import { describe, expect, it } from "vitest";
import { mergedBoardRows } from "./leaderboard-order";

const team = (id: string, rank: number) => ({ entryId: id, rank, points: 400 - rank, payout: 0 });
const lock = (rank: number) => ({ id: `l${rank}`, rank });
describe("leaderboard continuous rank order", () => {
  it("interleaves name-only rows between openable teams so ranks run 1,2,3,4...", () => {
    const rows = mergedBoardRows([team("a", 1), team("b", 2), team("c", 5)], [lock(3), lock(4), lock(6)], new Set(), false);
    expect(rows.map(r => r.row.rank)).toEqual([1, 2, 3, 4, 5, 6]);
  });
  it("keeps own team pinned on top", () => {
    const rows = mergedBoardRows([team("a", 1), team("me", 4)], [lock(2), lock(3)], new Set(["me"]), false);
    expect(rows.map(r => r.row.rank)).toEqual([4, 1, 2, 3]);
  });
  it("counts tied rows one by one instead of repeating the same rank", () => {
    const rows = mergedBoardRows([team("a", 1), team("b", 2)], [lock(3), lock(3), lock(3), lock(6)], new Set(), false);
    expect(rows.map(r => r.row.rank)).toEqual([1, 2, 3, 4, 5, 6]);
  });
  it("holds back teams ranked past the loaded page", () => {
    const rows = mergedBoardRows([team("a", 1), team("far", 900)], [lock(2), lock(3)], new Set(), true);
    expect(rows.map(r => r.row.rank)).toEqual([1, 2, 3]);
  });
});
