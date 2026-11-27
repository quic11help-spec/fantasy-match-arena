import { describe, expect, it } from "vitest";
import { ballToken, liveSnapshot, projectedScore } from "./live-snapshot";

describe("live snapshot", () => {
  it("projects 133/5 after 13.5 overs to 192 over 20 at 9.6 rpo (matches reference)", () => {
    expect(projectedScore("133/5 (13.5)")).toEqual({ runs: 192, rpo: 9.6 });
  });
  it("tokens wickets, wides and dots", () => {
    expect(ballToken({ commText: "Smith to Kumar, out Caught", legalRuns: 0 })).toBe("W");
    expect(ballToken({ commText: "Smith to Kumar, wide", totalRuns: 1, legalRuns: 0 })).toBe("WD");
    expect(ballToken({ commText: "Smith to Kumar, no run", legalRuns: 0 })).toBe("0");
  });
  it("finds not-out batters, striker and current bowler", () => {
    const s = liveSnapshot(
      { scoreCard: [{ inningsId: 1, batTeamDetails: { batsmenData: { a: { batId: 1, batName: "N Dhir", runs: 5, balls: 8, fours: 0, sixes: 0, outDesc: "batting" }, b: { batId: 2, batName: "R Kumar", runs: 0, balls: 1, fours: 0, sixes: 0, outDesc: "batting" }, c: { batId: 3, batName: "X Out", runs: 9, balls: 4, fours: 0, sixes: 0, outDesc: "c A b B" } } }, bowlTeamDetails: { bowlersData: { s: { bowlerId: 9, bowlName: "Nathan Smith", bowlShortName: "N Smith", overs: 2.5, maidens: 0, runs: 27, wickets: 2, economy: 9 } } } }] },
      [{ commentary: [{ inningsId: 1, commentaryList: [{ ballNbr: 2, commText: "Smith to Kumar, no run", legalRuns: 0, bowlerStriker: { bowlId: 9 } }, { ballNbr: 1, commText: "Smith to Dhir, 1 run", legalRuns: 1, bowlerStriker: { bowlId: 9 } }] }] }],
    );
    expect(s?.batters.map((b) => [b.name, b.striker])).toEqual([["N Dhir", false], ["R Kumar", true]]);
    expect(s?.bowler).toEqual({ name: "N Smith", wickets: 2, runs: 27, overs: 2.5 });
    expect(s?.recent).toEqual(["1", "0"]);
  });
});
