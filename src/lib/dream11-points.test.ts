import { describe, expect, it } from "vitest";
import { scorecardPoints, strikeRateBonus, economyBonus, milestoneBonus, wicketHaulBonus } from "./dream11-points";
import card from "./fixtures/ind-nz-2026-10-30-scorecard.json";
import { confirmedLineups } from "./confirmed-lineups";

const pts = (name: string) => scorecardPoints(card).find((p) => p.name === name)?.pts;

describe("Dream11 T20 scoring from the scorecard", () => {
  it("keeps all 22 confirmed live players scoreable before they bat or bowl", () => {
    const names = confirmedLineups["4810ea7c-5434-4479-be60-4b77f9f6d2a0"] ?? [];
    expect(new Set(names).size).toBe(22);
    const scored = scorecardPoints({ status: "success", data: { scorecard: [{ batting: [{ batsman: { name: "Laura Wolvaardt" }, r: 10, b: 10 }] }] } }, names);
    expect(scored).toHaveLength(22);
    expect(scored.find((p) => p.name === "Amy Jones")?.pts).toBe(4);
    expect(scored.find((p) => p.name === "Laura Wolvaardt")?.pts).toBe(14);
  });
  it("century with 6 fours and 10 sixes at SR 218 = 217 (Phillips)", () => expect(pts("Glenn Phillips")).toBe(217));
  it("4 wickets, economy 5.8 and a caught-and-bowled = 144 (Duffy)", () => expect(pts("Jacob Duffy")).toBe(144));
  it("merges the provider's alternate fielder name into the XI player", () => {
    expect(pts("Nitish Kumar Reddy")).toBe(75);
    expect(pts("Patkuri Nitish Reddy")).toBeUndefined();
  });
  it("best IND–NZ XI with C ×2 and VC ×1.5 is close to the original app's #1 of 1,391", () => {
    const top = scorecardPoints(card).slice(0, 11).map((p) => p.pts);
    const best = top.reduce((a, b) => a + b, 0) + (top[0] ?? 0) + (top[1] ?? 0) * 0.5;
    expect(best).toBe(1403);
  });
  it("bonus bands", () => {
    expect(milestoneBonus(49)).toBe(4); expect(milestoneBonus(100)).toBe(16);
    expect(wicketHaulBonus(3)).toBe(4); expect(wicketHaulBonus(5)).toBe(12);
    expect(strikeRateBonus(20, 9)).toBe(0); expect(strikeRateBonus(18, 10)).toBe(6); expect(strikeRateBonus(4, 10)).toBe(-6);
    expect(economyBonus(1, 3)).toBe(0); expect(economyBonus(4, 4.5)).toBe(6); expect(economyBonus(4, 12.5)).toBe(-6);
  });
  it("lineup-only players get the +4 playing bonus; unavailable scorecard returns nothing", () => {
    expect(scorecardPoints(card, ["Bench Player"]).find((p) => p.name === "Bench Player")?.pts).toBe(4);
    expect(scorecardPoints({ status: "failure" })).toEqual([]);
  });
});
