import { describe, expect, it } from "vitest";
import { rankByPoints, teamPoints } from "./team-scoring";
describe("API team scoring", () => {
  const players = Array.from({ length: 11 }, (_, i) => `Player${i}`);
  const team = { players, captain: "Player0", viceCaptain: "Player1" };
  it("adds all 11 API scores with captain 2x and vice captain 1.5x", () => {
    expect(teamPoints(team, players.map((name) => ({ name, pts: 10 })))).toBe(125);
  });
  it("recalculates when API points change, including corrections", () => {
    expect(teamPoints(team, players.map((name, i) => ({ name, pts: i === 0 ? 5 : 10 })))).toBe(115);
  });
  it("does not invent points when API has none", () => expect(teamPoints(team, [])).toBeNull());
  it("does not report a reduced total when one selected player has no API score", () => {
    expect(teamPoints(team, players.slice(1).map((name) => ({ name, pts: 10 })))).toBeNull();
  });
  it("rejects duplicate players", () => expect(teamPoints({ ...team, players: Array(11).fill("Player0") }, [{ name: "Player0", pts: 10 }])).toBeNull());
  it("rejects the same captain and vice captain", () => expect(teamPoints({ ...team, viceCaptain: "Player0" }, [{ name: "Player0", pts: 10 }])).toBeNull());
  it("ranks by points with shared ranks on ties", () => {
    expect(rankByPoints([{ pts: "30", rank: "#9", me: false }, { pts: "50", rank: "#8", me: false }, { pts: "50", rank: "#7", me: false }]).map((r) => r.rank)).toEqual(["#1", "#1", "#3"]);
  });
});