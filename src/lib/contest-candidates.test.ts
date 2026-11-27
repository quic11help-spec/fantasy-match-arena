import { expect, it } from "vitest";
import { completionCandidates, eligibleForCompletion } from "./contest-candidates";

it("skips empty and future contests before choosing provider work", () => {
  expect(eligibleForCompletion({ entries: [], match: {} }, 8000000)).toBe(false);
  expect(eligibleForCompletion({ entries: [{}], match: { start: 9000000 } }, 8000000)).toBe(false);
  expect(eligibleForCompletion({ entries: [{}], match: { start: 1 } }, 8000000)).toBe(true);
});

it("finds an eligible older contest behind forty newer ineligible contests", async () => {
  const rows = Array.from({ length: 40 }, (_, i) => ({
    id: `${i}`,
    created_at: "now",
    entries: [],
    match: {},
  }));
  rows.push({ id: "older", created_at: "before", entries: [{}] as never[], match: {} });
  const result = await completionCandidates(async () => rows, 8000000);
  expect(result.map((r) => r.id)).toEqual(["older"]);
});

it("continues after a full metadata page and keeps provider work capped at forty", async () => {
  const empty = Array.from({ length: 200 }, (_, i) => ({
    id: `${i}`,
    created_at: "now",
    entries: [],
    match: {},
  }));
  const eligible = Array.from({ length: 60 }, (_, i) => ({
    id: `old-${i}`,
    created_at: "before",
    entries: [{}],
    match: {},
  }));
  const cursors: unknown[] = [];
  const result = await completionCandidates(async (cursor) => {
    cursors.push(cursor);
    return cursor ? eligible : empty;
  }, 8000000);
  expect(cursors).toEqual([null, { createdAt: "now", id: "199" }]);
  expect(result).toHaveLength(40);
  expect(result[0]?.id).toBe("old-0");
});
