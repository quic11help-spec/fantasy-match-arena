import { describe, expect, it } from "vitest";
import { applyReferenceStats, referenceVenue, venueAvg } from "./reference-stats";
const start = Date.UTC(2026, 10, 18, 3, 30);
describe("reference stats", () => {
  it("adds credits and C/VC % from the saved AUS vs ENG data", () => {
    const [p] = applyReferenceStats([{ id: "x", name: "Mitchell Marsh", side: "Australia", credits: 7 }], ["ENG", "AUS"], start) as any[];
    expect(p.credits).toBe(9); expect(p.selPercent).toBeGreaterThan(50); expect(p.captainPercent).toBeGreaterThan(0); expect(p.vicePercent).toBeGreaterThan(0);
  });
  it("leaves other fixtures untouched", () => {
    const p = { id: "x", name: "Mitchell Marsh", credits: 7 };
    expect(applyReferenceStats([p], ["AUS", "ENG"], Date.UTC(2026, 0, 1))[0]).toBe(p);
  });
  it("has the venue line", () => { expect(referenceVenue(["AUS", "ENG"], start)?.avgRuns).toBe(227); });
  const nov27 = Date.UTC(2026, 10, 27, 4, 15);
  it("Avg Score matches the original (mean of 1st and 2nd innings: 145 at the Gabba)", () => {
    expect(venueAvg(referenceVenue(["AUS", "ENG"], nov27)!)).toBe(145);
  });
  it("uses the original's role for each player (L Shaw BAT, J Davies AR)", () => {
    const out = applyReferenceStats([{ id: "1", name: "Lachlan Shaw", role: "WK" }, { id: "2", name: "Joel Davies", role: "BOWL" }] as any, ["AUS", "ENG"], nov27) as any[];
    expect(out.map((p) => p.role)).toEqual(["BAT", "AR"]);
  });
});

describe("reference stats never cross teams", () => {
  it("does not give an AUS player's stats to an ENG squad player", async () => {
    const { applyReferenceStats } = await import("./reference-stats");
    const start = Date.UTC(2026, 10, 27, 8, 15);
    const squad = [
      { id: "a1", name: "Mitchell Marsh", side: "Australia" }, { id: "a2", name: "Nikhil Chaudhary", side: "Australia" },
      { id: "e1", name: "Harry Brook", side: "England" }, { id: "e2", name: "Nikhil Chaudhary", side: "England" },
    ];
    const out = applyReferenceStats(squad, ["AUS", "ENG"], start) as any[];
    expect(out.find((p) => p.id === "a2")?.short).toBe("N Chaudhary");
    expect(out.find((p) => p.id === "e2")?.short).toBeUndefined();
  });
});
