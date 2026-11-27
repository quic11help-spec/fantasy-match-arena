import { describe, expect, it } from "vitest";
import { completedFlightHistory, flightDisplayMultiplier } from "./aviator-display";

describe("flight multiplier display", () => {
  it.each([1.45, 1.5, 2.45])("does not overshoot %s before stopping", crash => {
    expect(flightDisplayMultiplier("fly", 60000, crash)).toBe(crash);
    expect(flightDisplayMultiplier("crash", 60000, crash)).toBe(crash);
  });
  it("does not reveal the running round in the history strip", () => {
    expect(completedFlightHistory([2], "fly", 1.45)).toEqual([2]);
    expect(completedFlightHistory([2], "crash", 1.45)).toEqual([2]);
    expect(completedFlightHistory([2], "wait", 1.45)).toEqual([1.45, 2]);
  });
});