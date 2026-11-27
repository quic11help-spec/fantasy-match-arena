import { describe, expect, it } from "vitest";
import { autoTeams, breakup } from "./prize-breakup";

const total = (t: ReturnType<typeof breakup>) => t.reduce((s, x) => s + (x.to - x.from + 1) * x.amount, 0);

describe("₹40 Lakhs Mega", () => {
  const teams = autoTeams("₹40 Lakhs");
  const tiers = breakup("₹40 Lakhs", teams);
  it("never pays out more than ₹40 Lakhs", () => expect(total(tiers)).toBeLessThanOrEqual(4_000_000));
  it("pays out almost all of it", () => expect(total(tiers)).toBeGreaterThan(3_990_000));
  it("about half the teams win", () => expect(tiers.at(-1)!.to).toBe(Math.floor(teams * 0.5)));
  it("last winners get ₹49 back", () => expect(tiers.at(-1)!.amount).toBe(49));
  it("higher rank never wins less", () => tiers.forEach((t, i) => i && expect(t.amount).toBeLessThanOrEqual(tiers[i - 1]!.amount)));
});

import { payoutDistribution as dist } from "./winning-calculator";
describe("IND–NZ 30 Oct real mega", () => {
  it("pays ₹34,58,560 / ₹4.5L / ₹2.2L / ₹1.3L to ranks 1–4 within ₹1.97 Cr", () => {
    const d = dist({ totalTeams: 496836, entryFee: 49, poolPercent: 80, fixedPool: 19700000, topPrizes: [3458560, 450000, 220000, 130000] });
    expect(d.tiers.slice(0, 4).map((t) => t.amount)).toEqual([3458560, 450000, 220000, 130000]);
    expect(d.tiers.reduce((s, t) => s + (t.to - t.from + 1) * t.amount, 0)).toBe(19700000);
  });
});
