import { expect, it } from "vitest";
import { matchDestination } from "./match-destination";
it("opens upcoming joined matches in contests and team creation", () => {
  expect(matchDestination({ time: "8:00 PM", stage: "Upcoming" })).toBe("/match");
});
it("opens live joined matches in live standings", () => {
  expect(matchDestination({ time: "Live", stage: "Live" })).toBe("/live");
});
it("opens completed joined matches in results", () => {
  expect(matchDestination({ time: "8:00 PM", stage: "Completed" })).toBe("/completed");
});