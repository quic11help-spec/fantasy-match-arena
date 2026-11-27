import { describe, expect, it } from "vitest";
import { MRW_REFERENCE, MRW_TIERS, mrwEntries, mrwFirstTeam, mrwResults } from "./mrw-reference";
import { contribution } from "./contest-model";
import { tierAmount } from "./prize-breakup";

describe("owner AS-W vs MR-W completed first rank", () => {
  it("owner has four teams: T4 #1 ₹5,96,320, two ₹49 wins and one without winnings", () => {
    const entries = mrwEntries("owner");
    const results = mrwResults();
    const own = entries.filter(e => e.userId === "owner").map(e => [e.team, results.find(r => r.entryId === e.id)!.rank, results.find(r => r.entryId === e.id)!.payout]);
    expect(own).toEqual([["T4", 1, 596320], ["T1", 18642, 49], ["T2", 33917, 49], ["T3", 63208, 0]]);
    expect(own.reduce((a, r) => a + (r[2] as number), 0)).toBe(MRW_REFERENCE.winning);
    expect(MRW_REFERENCE.winning).toBe(596418);
  });
  it("prize ladder matches the screenshots, ties share prizes", () => {
    expect([1, 2, 3, 4, 5, 22, 29, 56, 106, 201, 7200, 7201, 51522].map(r => tierAmount(MRW_TIERS, r))).toEqual([596320, 100000, 55000, 22000, 15000, 600, 500, 200, 100, 60, 60, 49, 49]);
    expect(((tierAmount(MRW_TIERS, 3) ?? 0) + (tierAmount(MRW_TIERS, 4) ?? 0)) / 2).toBe(38500);
    expect(((tierAmount(MRW_TIERS, 5) ?? 0) + (tierAmount(MRW_TIERS, 6) ?? 0)) / 2).toBe(12500);
    expect(((tierAmount(MRW_TIERS, 15) ?? 0) + (tierAmount(MRW_TIERS, 16) ?? 0)) / 2).toBe(750);
  });
  it("T4 team: Wareham C 378, Webb VC 156, total 1,186", () => {
    const entry = mrwEntries("owner")[0]!;
    const team = mrwFirstTeam(MRW_REFERENCE.id, entry, ["Adelaide Strikers Women", "Melbourne Renegades Women"])!;
    const pts = team.entry.players.map(p => contribution(team.entry, p, team.scores)?.effective ?? NaN);
    expect(pts).toEqual([36, 156, 96, 378, 138, 58, 22, 32, 52, 113, 105]);
    expect(pts.reduce((a, b) => a + b, 0)).toBe(1186);
  });
});
