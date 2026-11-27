import { describe, expect, it } from "vitest";
import { payoutDistribution, referenceTopPrizes } from "./winning-calculator";

describe("reference mega ladder", () => {
  it("uses ₹6 L / ₹2.70 L / ₹1.20 L / ₹60,000 / ₹30,000 / ₹20,000 / ₹15,000 for a ₹39.20 Lakh pool", () => {
    const base = { totalTeams: 100000, entryFee: 49, poolPercent: 80, fixedPool: 3920000 };
    const topPrizes = referenceTopPrizes(base);
    expect(topPrizes).toEqual([600000, 270000, 120000, 60000, 30000, 20000, 15000]);
    const tiers = payoutDistribution({ ...base, topPrizes }).tiers;
    expect(tiers.slice(0, 7).map((t) => t.amount)).toEqual([600000, 270000, 120000, 60000, 30000, 20000, 15000]);
    expect(tiers.reduce((s, t) => s + (t.to - t.from + 1) * t.amount, 0)).toBeLessThanOrEqual(3920000);
  });
});
