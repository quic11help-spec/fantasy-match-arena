import { describe, expect, it } from "vitest";
import { originalMinesMultiplier } from "./casino-games";
describe("original Mines ladder", () => {
  it("matches the original 3-mine strip", () => {
    expect([1, 2, 3, 4, 5].map(n => originalMinesMultiplier(n, 3))).toEqual([1.12, 1.28, 1.47, 1.71, 1.99]);
  });
});
import { originalDiceOdds } from "./casino-games";
describe("original Dice odds", () => {
  it("Over 50.50 gives 49.50% chance and x2.0000 like the original", () => {
    expect(originalDiceOdds(50.5, true)).toEqual({ chance: 49.5, multiplier: 2 });
  });
});
import { WHEEL_SEGMENTS, limboChance } from "./casino-games";
describe("original Wheel and Limbo", () => {
  it("every Wheel difficulty has 30 segments returning 99%", () => {
    for (const s of Object.values(WHEEL_SEGMENTS)) { expect(s).toHaveLength(30); expect(+(s.reduce((a, b) => a + b, 0) / 30).toFixed(4)).toBe(0.99); }
  });
  it("Limbo 2.00x target has 49.5% win chance", () => { expect(limboChance(2)).toBe(49.5); });
});
