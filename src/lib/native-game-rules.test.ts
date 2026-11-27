import { describe, it, expect } from "vitest";
import { diceTarget, limboTarget, nativeStake, quotedPayout } from "./native-game-rules";
import { chickenLadder, originalDiceOdds, originalMinesMultiplier, WHEEL_SEGMENTS } from "./casino-games";

describe("verified native game rules", () => {
  it("accepts the requested 10x and 15x target multipliers exactly", () => { expect(limboTarget(10)).toBe(10); expect(limboTarget(15)).toBe(15); });
  it("matches the original ₹10 lakh stake maximum without a ₹50,000 cap", () => { expect(nativeStake(50001)).toBe(50001); expect(nativeStake(1000000)).toBe(1000000); expect(nativeStake(10000000)).toBe(1000000); });
  it("floors cashout quotes to paise, matching settlement", () => { expect(quotedPayout(1.15, 1.3)).toBe(1.49); });
  it("uses two-decimal Dice targets within 2–98", () => { expect(diceTarget(60.01)).toBe(60.01); expect(diceTarget(100)).toBe(98); expect(diceTarget(0)).toBe(2); });
  it("keeps Limbo in its accepted 1.01–1000000 range", () => { expect(limboTarget(1)).toBe(1.01); expect(limboTarget(2000000)).toBe(1000000); });
  it("matches the original 50.50 Over chance and multiplier", () => { expect(originalDiceOdds(50.5, true)).toEqual({ chance: 49.5, multiplier: 2 }); });
  it("matches all first-five three-mine multipliers", () => { expect([1,2,3,4,5].map(n => originalMinesMultiplier(n, 3))).toEqual([1.12,1.28,1.47,1.71,1.99]); });
  it("uses 30 segments for each difficulty", () => { expect(Object.values(WHEEL_SEGMENTS).map(s => s.length)).toEqual([30,30,30]); });
  it("matches the original High Chicken ladder", () => { expect(chickenLadder("hard")).toEqual([1.30,1.77,2.45,3.47,5.05,7.58,11.80,19.18,32.88,60.29,120.58,271.32,723.52,2532.32,15193.92]); });
  it("matches the original Expert Chicken ladder", () => { expect(chickenLadder("daredevil")).toEqual([1.96,4.13,9.31,22.61,60.29,180.88,633.08,2743.34,16460.08,181060.88]); });
});