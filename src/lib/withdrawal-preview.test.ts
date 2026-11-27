import { expect, it } from "vitest";
import { nextPreviewDelay, previewWithdrawal, WITHDRAWAL_PREVIEW_AMOUNTS, WITHDRAWAL_PREVIEW_NAMES } from "./withdrawal-preview";
it("has 500 distinct users and cycles through all before repeating", () => {
  expect(new Set(WITHDRAWAL_PREVIEW_NAMES).size).toBe(500);
  const names = new Set(Array.from({ length: 500 }, (_, i) => previewWithdrawal(i, 0, 0).name));
  expect(names.size).toBe(500);
});
it("refreshes every 30 to 40 seconds", () => {
  expect(nextPreviewDelay(0)).toBe(30_000);
  expect(nextPreviewDelay(0.999)).toBeLessThanOrEqual(40_000);
});
it("uses small and lakh amounts up to 20 lakh", () => {
  expect(WITHDRAWAL_PREVIEW_AMOUNTS).toContain(500);
  expect(WITHDRAWAL_PREVIEW_AMOUNTS).toContain(2_000_000);
  expect(previewWithdrawal(1, 0, 0.99).amount).toBe(2_000_000);
});
