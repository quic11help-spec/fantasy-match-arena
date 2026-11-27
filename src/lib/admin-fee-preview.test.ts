import { describe, expect, it } from "vitest";
import { LIMIT_TIERS, parsePreviewFee } from "./admin-fee-preview";

describe("admin sample fee", () => {
  it.each([1, 2, 5, 10, 500])("accepts an independently entered ₹%i fee", (amount) => {
    expect(parsePreviewFee(String(amount))).toBe(amount);
  });
  it("rejects negative, empty and non-finite fees", () => {
    for (const value of ["-1", "", "Infinity", "abc", "1.234"]) {
      expect(parsePreviewFee(value)).toBeNull();
    }
  });
});

describe("sample limit tiers", () => {
  it("sets every sample fee to limit / 1000", () => {
    for (const entry of LIMIT_TIERS) {
      expect(entry.fee).toBe(entry.limit / 1000);
    }
  });
  it("keeps tiers in ascending order from ₹1 Lakh to ₹20 Crore", () => {
    expect(LIMIT_TIERS.at(0)?.limit).toBe(100000);
    expect(LIMIT_TIERS.at(-1)?.limit).toBe(200000000);
    for (let index = 1; index < LIMIT_TIERS.length; index += 1) {
      const current = LIMIT_TIERS[index];
      const previous = LIMIT_TIERS[index - 1];
      expect(current && previous && current.limit > previous.limit).toBe(true);
    }
  });
});