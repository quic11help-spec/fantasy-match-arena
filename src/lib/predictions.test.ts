import { describe, it, expect } from "vitest";
import { potentialWin, lockLabel, availableMarkets, suggestedMarkets, isMarketOpen, type Market } from "./predictions";
describe("predictions", () => {
  it("returns amount × multiplier", () => { expect(potentialWin(100, 1.39)).toBe(139); expect(potentialWin(50, 2.52)).toBe(126); });
  it("locked markets have no label", () => { expect(lockLabel("2026-01-01T00:00:00Z", Date.parse("2026-01-02T00:00:00Z"))).toBeNull(); });
  it("formats remaining time", () => { expect(lockLabel("2026-01-01T19:56:00Z", Date.parse("2026-01-01T00:00:00Z"))).toBe("19h 56m"); });
  it('current original duck multiplier gives ₹79 for ₹50 YES and ₹125 for NO', () => {
    expect(potentialWin(50, 1.58)).toBe(79);
    expect(potentialWin(50, 2.5)).toBe(125);
  });
  it('available questions exclude locked, settled and invalid dates without deleting history', () => {
    const now=Date.parse('2026-11-19T05:27:00Z');
    const current: Market={id:'new',question:'IND-A vs NEP',lock_at:'2026-11-20T18:00:00Z',yes_pct:61.2,yes_odds:1.58,no_odds:2.5,status:'open',result:null};
    const all=[current,{...current,id:'old',lock_at:'2026-11-18T00:00:00Z'},{...current,id:'settled',status:'settled'},{...current,id:'invalid',lock_at:'invalid'}];
    expect(availableMarkets(all,now).map(m=>m.id)).toEqual(['new']);
    expect(isMarketOpen(current,Date.parse(current.lock_at))).toBe(false);
    expect(all).toHaveLength(4);
  });
  it('Home keeps every available match instead of hiding questions after the first four', () => {
    const base: Market={id:'first',question:'AUS vs ENG',lock_at:'2026-11-21T14:15:00Z',yes_pct:50,yes_odds:1.44,no_odds:1.87,status:'open',result:null};
    const questions=['AUS vs ENG','BN-A vs AF-A','LBL vs SPR','DV vs MIE','BH-W vs AS-W','NED-W vs SL-W'];
    const rows=questions.map((question,i)=>({...base,id:`market-${i}`,question}));
    expect(suggestedMarkets(rows,Date.parse('2026-11-21T09:30:00Z')).map(m=>m.question)).toEqual(questions);
    expect(suggestedMarkets(rows,Date.parse('2026-11-21T14:15:00Z'))).toHaveLength(0);
  });
});

import { marketOptions as mo, optionLabel as ol } from "./predictions";
describe("match winner predictions", () => {
  const base = { id: "1", question: "DV vs MIE", lock_at: "2099-01-01T00:00:00Z", yes_pct: 0, yes_odds: 0, no_odds: 0, status: "open", result: null };
  it("uses the original team odds, not YES/NO", () => {
    const m = { ...base, options: [{ key: "o1", short: "DV", name: "Desert Vipers", odds: 2, pct: 48 }, { key: "o2", short: "MIE", name: "MI Emirates", odds: 1.87, pct: 52 }] };
    expect(mo(m).map((o) => o.odds)).toEqual([2, 1.87]);
    expect(ol(m, "o2")).toBe("MIE");
  });
  it("YES/NO markets keep their saved odds", () => {
    expect(mo({ ...base, yes_pct: 73.2, yes_odds: 1.31, no_odds: 3.57 }).map((o) => [o.key, o.odds])).toEqual([["yes", 1.31], ["no", 3.57]]);
  });
});
