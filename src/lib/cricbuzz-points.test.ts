import { describe, expect, it } from "vitest";
import { cricbuzzPoints, canonicalName, scorecardPoints } from "./dream11-points";
import { dotBalls, isDotToken, pickMatch } from "./cricbuzz";
import card from "./fixtures/ind-nz-2026-10-30-scorecard.json";
import cb from "./fixtures/ind-nz-2026-10-30-cricbuzz-scorecard.json";
import comm from "./fixtures/ind-nz-2026-10-30-cricbuzz-comm.json";
import type { CbCommentary, CbScorecard } from "./cricbuzz";

const lineup = scorecardPoints(card).map((p) => p.name);
const scored = cricbuzzPoints(cb as CbScorecard, comm as CbCommentary[], new Map(), lineup);
const pts = (n: string) => scored.find((p) => p.name === n)?.pts;

describe("Dream11 dot balls and second-source scoring", () => {
  it("dot = no runs charged on a legal ball (incl. wicket, byes, leg byes)", () => {
    expect(["0", "W", "L1", "B4"].every(isDotToken)).toBe(true);
    expect(["1", "4", "Wd", "N1", "N4"].some(isDotToken)).toBe(false);
  });
  it("bowler dots add up to the batters' dots faced (33 NZ innings, 54 IND innings)", () => {
    const d = dotBalls(comm as CbCommentary[]);
    expect([...d.values()].reduce((a, b) => a + b, 0)).toBe(33 + 54);
  });
  it("Duffy: 4 wickets, economy bonus, c&b and 14 dot balls = 158", () => expect(pts("Jacob Duffy")).toBe(158));
  it("batting-only players are unchanged (Phillips 217)", () => expect(pts("Glenn Phillips")).toBe(217));
  it("short commentary names map onto the saved-team spelling", () => {
    expect(canonicalName("Nitish Reddy", lineup)).toBe("Nitish Kumar Reddy");
    expect(pts("Nitish Kumar Reddy")).toBe(79);
  });
  it("direct-hit run out +12, two-fielder run out +6 each", () => {
    const mk = (outDesc: string, f: number[]): CbScorecard => ({ scoreCard: [{ inningsId: 1, batTeamDetails: { batsmenData: { b1: { batId: 1, batName: "Bat One", runs: 5, balls: 4, fours: 0, sixes: 0, wicketCode: "RUNOUT", outDesc, ...(f[0] !== undefined ? { fielderId1: f[0] } : {}), ...(f[1] !== undefined ? { fielderId2: f[1] } : {}) } } }, bowlTeamDetails: { bowlersData: {} } }] });
    const ids = new Map([[2, "Fielder Two"], [3, "Fielder Three"]]);
    expect(cricbuzzPoints(mk("run out (Fielder Two)", [2]), [], ids).find((p) => p.name === "Fielder Two")?.pts).toBe(16);
    const two = cricbuzzPoints(mk("run out (Fielder Two/Fielder Three)", [2, 3]), [], ids);
    expect(two.find((p) => p.name === "Fielder Two")?.pts).toBe(10);
    expect(two.find((p) => p.name === "Fielder Three")?.pts).toBe(10);
  });
  it("finds the same fixture by both team names and start time", () => {
    const list = [{ matchId: 1, startDate: Date.parse("2026-10-30T06:00:00Z"), teams: ["New Zealand", "NZ", "India", "IND"] }, { matchId: 2, startDate: Date.parse("2026-10-30T06:00:00Z"), teams: ["India A", "INDA", "New Zealand A", "NZA"] }];
    expect(pickMatch(list, ["New Zealand", "India"], ["NZ", "IND"], Date.parse("2026-10-30T06:00:00Z"))).toBe(1);
    expect(pickMatch(list, ["New Zealand", "India"], ["NZ", "IND"], Date.parse("2026-11-05T06:00:00Z"))).toBeNull();
  });
});
