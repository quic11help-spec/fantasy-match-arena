import { describe, expect, it } from "vitest";
import { CONTEST_TEMPLATES, templatePayout, templateBySlug } from "./contest-catalog";
import { payoutDistribution } from "./winning-calculator";

describe("contest catalog", () => {
  it("every contest has a valid prize ladder that pays its full pool", () => {
    for (const tpl of CONTEST_TEMPLATES) {
      const d = payoutDistribution(templatePayout(tpl));
      expect(d.pool).toBe(tpl.pool);
      expect(d.tiers.reduce((s, x) => s + (x.to - x.from + 1) * x.amount, 0)).toBe(tpl.pool);
    }
  });
  it("₹5 Trending contest: 1 lakh spots, ₹4 lakh pool, ₹70,000 first prize", () => {
    const tpl = templateBySlug("gpp-5")!;
    expect(tpl.spots).toBe(100000);
    expect(payoutDistribution(templatePayout(tpl)).tiers[0]!.amount).toBe(70000);
  });
  it("Head-to-Head ₹15 pays ₹27 to the winner", () => {
    expect(payoutDistribution(templatePayout(templateBySlug("h2h-15")!)).tiers).toEqual([{ from: 1, to: 1, amount: 27 }]);
  });
  it("Winner Take All ₹77 pays all ₹280 to rank 1", () => {
    expect(payoutDistribution(templatePayout(templateBySlug("wta-77")!)).tiers).toEqual([{ from: 1, to: 1, amount: 280 }]);
  });
  it("2 Winners ₹30 pays ₹70 then ₹35", () => {
    expect(payoutDistribution(templatePayout(templateBySlug("w2-30")!)).tiers).toEqual([{ from: 1, to: 1, amount: 70 }, { from: 2, to: 2, amount: 35 }]);
  });
  it("slugs are unique", () => {
    expect(new Set(CONTEST_TEMPLATES.map((c) => c.slug)).size).toBe(CONTEST_TEMPLATES.length);
  });
});
