import { describe, expect, it } from "vitest";
import { shortPrize } from "./UpcomingContest";
describe("shortPrize", () => {
  it("shows whole lakhs like the original", () => expect(shortPrize("₹4,00,000")).toBe("₹4 Lakhs"));
  it("shows crores", () => expect(shortPrize("₹1,50,00,000")).toBe("₹1.5 Crores"));
  it("keeps small amounts", () => expect(shortPrize("₹70,000")).toBe("₹70,000"));
  it("keeps already short text", () => expect(shortPrize("₹39.20 Lakhs")).toBe("₹39.20 Lakhs"));
});
