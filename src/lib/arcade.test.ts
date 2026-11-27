import { describe, expect, it } from "vitest";
import { multiplierFromDraw, validTarget, limboScore, flightScore } from "./arcade";
describe("free arcade rounds", () => {
  it("bounds free multipliers from 1 to 100", () => {
    expect(multiplierFromDraw(0)).toBe(1);
    expect(multiplierFromDraw(0.99999)).toBe(100);
  });
  it("accepts only finite targets from 1.1 to 100", () => {
    expect(validTarget(1)).toBe(false);
    expect(validTarget(1.1)).toBe(true);
    expect(validTarget(100)).toBe(true);
    expect(validTarget(101)).toBe(false);
    expect(validTarget(NaN)).toBe(false);
  });
  it("awards points only when Limbo reaches its target", () => {
    expect(limboScore(2, 2)).toBe(20);
    expect(limboScore(1.99, 2)).toBe(0);
  });
  it("never awards flight points at or after a crash", () => {
    expect(flightScore(2, 2)).toBe(0);
    expect(flightScore(2.01, 2)).toBe(0);
    expect(flightScore(1.5, 2)).toBe(15);
  });
});
