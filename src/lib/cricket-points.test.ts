import { describe, expect, it } from "vitest";
import { parseCricketPoints } from "./cricket-points";
describe("real provider points", () => {
  it("keeps 1300 points without a cap or double counting innings", () => {
    expect(parseCricketPoints({ status: "success", data: { totals: [{ name: "Player", points: 1300 }], innings: [{ batting: [{ name: "Player", points: 1300 }] }] } })).toEqual([{ name: "Player", pts: 1300 }]);
  });
  it("includes batting bowling and catching across innings when totals are absent", () => {
    expect(parseCricketPoints({ status: "success", data: { innings: [{ batting: [{ name: "Player", points: 700 }], bowling: [{ name: "Player", points: 400 }], catching: [{ name: "Player", points: 100 }] }] } })).toEqual([{ name: "Player", pts: 1200 }]);
  });
  it("retains genuine zero and negative points", () => {
    expect(parseCricketPoints({ status: "success", data: { totals: [{ name: "A", points: 0 }, { name: "B", points: -2 }] } })).toEqual([{ name: "A", pts: 0 }, { name: "B", pts: -2 }]);
  });
  it("rejects partial invalid and duplicate total replies", () => {
    expect(parseCricketPoints({ status: "success", data: { totals: [{ name: "A", points: null }] } })).toEqual([]);
    expect(parseCricketPoints({ status: "success", data: { totals: [{ name: "A", points: 10 }, { name: "A", points: 20 }] } })).toEqual([]);
    expect(parseCricketPoints({ status: "failure", data: { totals: [{ name: "A", points: 100 }] } })).toEqual([]);
  });
});