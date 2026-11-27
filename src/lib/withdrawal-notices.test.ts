import { describe, expect, it } from "vitest";
import { reviewRemaining, validateNotice } from "./withdrawal-notices";
describe("withdrawal notices", () => {
  it("counts down a real deadline without a negative timer", () => {
    expect(reviewRemaining("2026-11-16T04:00:00Z", Date.parse("2026-11-16T03:00:00Z"))).toBe(
      "01:00:00",
    );
    expect(reviewRemaining("2026-11-16T04:00:00Z", Date.parse("2026-11-16T05:00:00Z"))).toBe(
      "Review time reached",
    );
  });
  it("does not show a running countdown for a decided withdrawal", () => {
    expect(reviewRemaining("2026-11-16T04:00:00Z", 0, "approved")).toBeNull();
    expect(reviewRemaining("2026-11-16T04:00:00Z", 0, "rejected")).toBeNull();
  });
  it("rejects invented or expired deadlines", () => {
    const input = {
      transactionId: "a5d1213e-82ed-4008-b621-88a23283ac3e",
      title: "Withdrawal update",
      body: "Review in progress",
      reviewBy: "invalid",
    };
    expect(() => validateNotice(input, 1000)).toThrow();
    expect(() => validateNotice({ ...input, reviewBy: "1970-01-01T00:00:00Z" }, 1000)).toThrow();
    expect(validateNotice({ ...input, reviewBy: null }, 1000).reviewBy).toBeNull();
  });
});
