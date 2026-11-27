import { describe, expect, it } from "vitest";
import { teamCredits } from "./team-credits";

const p = (id: string, credits?: number) => ({ id, name: id, ...(credits !== undefined ? { credits } : {}) }) as never;
const left = (ids: string[], seed = "") => 100 - Object.values(teamCredits(ids.map((i) => p(i)), [], seed)).reduce((a, b) => a + b, 0);
describe("team credits view", () => {
  it("uses saved provider credits when every player has them", () => {
    expect(teamCredits([p("a", 9), p("b", 8.5)], [])).toEqual({ a: 9, b: 8.5 });
  });
  it("same team always gets the same credits, every credit below 10", () => {
    const players = Array.from({ length: 11 }, (_, i) => p(`P${i}`));
    expect(teamCredits(players, [], "team-1")).toEqual(teamCredits(players, [], "team-1"));
    for (const c of Object.values(teamCredits(Array.from({ length: 30 }, (_, i) => p(`P${i}`)), [], "team-1"))) expect(c).toBeLessThan(10);
  });
  it("credits left is random per team, below 100 and never negative", () => {
    const players = Array.from({ length: 11 }, (_, i) => `Player ${i}`);
    const lefts = Array.from({ length: 12 }, (_, t) => left(players, `team-${t}`));
    expect(new Set(lefts).size).toBeGreaterThan(1);
    for (const l of lefts) {
      expect(l).toBeLessThan(100);
      expect(l).toBeGreaterThanOrEqual(0);
    }
  });
});
