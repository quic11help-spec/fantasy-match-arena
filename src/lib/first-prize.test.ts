import { describe, expect, it } from "vitest";
import { firstPrizeAmount, firstPrizeLabel } from "./first-prize";
import { SSW_REFERENCE } from "./ssw-reference";
import type { Contest } from "./contest-model";

const base = (over: Partial<Contest>): Contest => ({ id: "x", match_key: "k", provider_id: null, match: { a: { code: "A", flag: "A", name: "A" }, b: { code: "B", flag: "B", name: "B" }, id: "m", day: "", time: "" } as never, title: "Mega", prize: "₹45.78 Lakhs", entry_fee: 49, total_spots: 115729, entries: [], private_testing: true, final_snapshot: null, finalized_at: null, ...over });

describe("1st prize chip", () => {
  it("shows ₹8.22 L on the ST-W vs SS-W contest", () => {
    expect(firstPrizeLabel(firstPrizeAmount(base({ id: SSW_REFERENCE.id })))).toBe("₹8.22 L");
  });
  it("never shows a dash for a contest with a prize and no results", () => {
    expect(firstPrizeLabel(firstPrizeAmount(base({ id: "other" })))).not.toBe("—");
  });
});
