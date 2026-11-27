import { expect, it } from "vitest";
import { INDNZ_LIVE_REFERENCE, INDNZ_VISIBLE_TIERS, indnzLiveReference, indnzFirstEntry, indnzFirstHighlight } from "./indnz-live-reference";
import type { ContestEntry, ContestResult } from "./contest-model";
it("matches the requested first prize", () => expect(INDNZ_VISIBLE_TIERS[0]?.amount).toBe(1888688));
it("matches the requested filled count", () => expect(INDNZ_LIVE_REFERENCE.spots).toBe(312287));
it("keeps the screenshot refund band", () => expect(INDNZ_VISIBLE_TIERS.at(-1)).toEqual({ from: 48601, to: 168048, amount: 49 }));
it("does not apply the owner presentation to other users or public contests", () => {
  const c = { id: INDNZ_LIVE_REFERENCE.contestId, private_testing: true, payout_config: { totalTeams: 380103, entryFee: 49, poolPercent: 80, board: { ownerPreview: "owner" } } };
  expect(indnzLiveReference(c, "owner")).toBe(INDNZ_LIVE_REFERENCE);
  expect(indnzLiveReference(c, "other")).toBeNull();
  expect(indnzLiveReference({ ...c, private_testing: false }, "owner")).toBeNull();
});
it("labels only the first API-ranked representative without attaching the requested account", () => {
  const entry: ContestEntry = { id: "mega-1", user: "Field", code: "OLD", team: "T7", players: [], captain: "", viceCaptain: "" };
  const c = { id: INDNZ_LIVE_REFERENCE.contestId, private_testing: true, payout_config: { totalTeams: 312287, entryFee: 49, poolPercent: 80, board: { ownerPreview: "owner" } } };
  const results: ContestResult[] = [{ entryId: entry.id, points: 273, rank: 1, payout: 0 }];
  const display = indnzFirstEntry(c, results, entry, "owner");
  expect(display.user).toBe("User637405");
  expect(display.code).toBe("9B148");
  expect(display.userId).toBeUndefined();
  expect(entry.user).toBe("Field");
  expect(results[0]?.points).toBe(273);
  expect(indnzFirstHighlight(c, results, entry.id, "owner")).toBe(true);
  expect(indnzFirstEntry(c, results, entry, "other")).toBe(entry);
});