import { describe, expect, it } from "vitest";
import { aviatorMultiplierAt, originalAviatorCrash } from "./casino-games";
describe("original aviator", () => {
  it("crash point uses 99% RTP and floors", () => {
    expect(originalAviatorCrash(0)).toBe(1);
    expect(originalAviatorCrash(0.5)).toBe(1.98);
    expect(originalAviatorCrash(0.9)).toBe(9.9);
  });
  it("multiplier starts at 1.00 and grows", () => {
    expect(aviatorMultiplierAt(0)).toBe(1);
    expect(aviatorMultiplierAt(10000)).toBe(1.82);
  });
});
