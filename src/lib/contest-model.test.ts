import { describe, expect, it } from "vitest";
import { resultsFor, contribution, validateEntry, contestResults, type ContestEntry, type Contest } from "./contest-model";
const names = ["B Patterson", "E Johnston", "A O'Neil", "C Knott", "E Larosa", "G Harris", "M Penna", "S Ginger", "A Wellington", "C White", "S Glenn"];
const scores = [38, 60, 60, 75, 94, 61, 204, 27, 61, 99, 50].map((pts, i) => ({ name: names[i] ?? "", pts }));
const winning: ContestEntry = { id: "winner", user: "User149426SR", code: "2FIEV", team: "T2", players: names.map((name) => ({ id: name, name })), captain: "M Penna", viceCaptain: "C White" };
describe("reference team scoring", () => {
  it("matches reference winning total 1082.5", () => expect(resultsFor([winning], scores)[0]?.points).toBe(1082.5));
  it("matches other reference total 890.5", () => {
    const other = { ...winning, viceCaptain: "G Harris", players: ["B Patterson", "M Wrigley", "E Johnston", "de Broughe", "A O'Neil", "G Harris", "M Penna", "E Wilson", "A Wellington", "C White", "S Glenn"].map((name) => ({ id: name, name })) };
    expect(resultsFor([other], [...scores, { name: "M Wrigley", pts: 0 }, { name: "de Broughe", pts: 23 }, { name: "E Wilson", pts: 0 }])[0]?.points).toBe(890.5);
  });
  it("applies captain multiplier once", () => expect(contribution(winning, winning.players.find((p) => p.name === "M Penna") ?? { id: "", name: "" }, scores)?.effective).toBe(408));
  it("ranks tied entries equally", () => expect(resultsFor([winning, { ...winning, id: "second" }], scores).map((r) => r.rank)).toEqual([1, 1]));
  it("does not turn missing provider players into zero", () => expect(resultsFor([winning], scores.slice(1))[0]?.points).toBeNull());
  it("rejects duplicate roster", () => expect(() => validateEntry({ ...winning, players: Array(11).fill(winning.players[0]) })).toThrow());
  it("final snapshots are not changed by live corrections", () => {
    const c = { entries: [winning], final_snapshot: { results: [{ entryId: "winner", points: 1082.5, rank: 1, payout: null }] } } as Contest;
    expect(contestResults(c, [{ name: "M Penna", pts: 1 }])[0]?.points).toBe(1082.5);
  });
});