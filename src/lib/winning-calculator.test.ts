import { describe, it, expect } from "vitest";
import { payoutDistribution, selectedWinning, calculatedContest } from "./winning-calculator";
import type { Contest, ContestEntry } from "./contest-model";

const players = Array.from({ length: 11 }, (_, i) => ({ id: `p${i}`, name: `Player ${i}` }));
const entry = (id: string, userId: string): ContestEntry => ({ id, userId, user: "User", code: id, team: id, players, captain: "p0", viceCaptain: "p1" });
const config = { totalTeams: 2, entryFee: 49, poolPercent: 80 };
const contest: Contest = { id: "c1", provider_id: "provider", match_key: "match", match: { id: "provider", a: { code: "IND", name: "India" }, b: { code: "NZ", name: "New Zealand" }, day: "30 Oct", time: "", league: "T20" } as Contest["match"], title: "Mega", prize: "₹78", entry_fee: 49, total_spots: 2, entries: [entry("t1", "u1"), entry("t2", "u2")], private_testing: false, finalized_at: "2026-10-31", final_snapshot: { points: players.map((p) => ({ name: p.name, pts: 10 })), results: [], capturedAt: "2026-10-31", dreamPlayerIds: [] } };
describe("automatic admin winnings", () => {
  it("fits the ₹57.65 lakh pool into a 500000-entry ₹49 field without overallocating", () => {
    const d = payoutDistribution({ totalTeams: 500000, entryFee: 49, poolPercent: 80, fixedPool: 5765000 });
    expect(d.pool).toBe(5765000);
    expect(d.tiers.reduce((s,t) => s+(t.to-t.from+1)*t.amount,0)).toBe(5765000);
  });
  it("preserves the AS-W–MS-W screenshot top prizes within its ₹37.29 lakh pool", () => {
    const d = payoutDistribution({ totalTeams: 95120, entryFee: 49, poolPercent: 80, fixedPool: 3729000, topPrizes: [591000,150000,80000,50000,25000,15000,10000,7500,5500,4500] });
    expect(d.tiers.slice(0, 4).map((t) => t.amount)).toEqual([591000,150000,80000,50000]);
    expect(d.tiers.reduce((s,t) => s+(t.to-t.from+1)*t.amount,0)).toBe(3729000);
  });
  it("600000 entries at ₹49 collect ₹29400000", () => expect(payoutDistribution({ totalTeams: 600000, entryFee: 49, poolPercent: 80 }).collection).toBe(29400000));
  it("allocates exactly ₹23520000 at 80 percent", () => { const d = payoutDistribution({ totalTeams: 600000, entryFee: 49, poolPercent: 80 }); expect(d.pool).toBe(23520000); expect(d.tiers.reduce((s, t) => s + (t.to - t.from + 1) * t.amount, 0)).toBe(23520000); });
  it("shares occupied prize positions for equal API points", () => { const r = calculatedContest(contest, config).results; expect(r.map((x) => x.rank)).toEqual([1, 1]); expect(r.map((x) => x.points)).toEqual([125, 125]); expect(r.map((x) => x.payout)).toEqual([39, 39]); });
  it("counts one same roster entered in two contests as one team and two contests", () => { const result = selectedWinning([contest, { ...contest, id: "c2" }], [{ contestId: "c1", entryIds: ["t1"], config }, { contestId: "c2", entryIds: ["t1"], config }], "u1"); expect(result.teams).toBe(1); expect(result.contests).toBe(2); expect(result.amount).toBe(78); });
  it("rejects another user's entry", () => expect(() => selectedWinning([contest], [{ contestId: "c1", entryIds: ["t2"], config }], "u1")).toThrow("belong"));
  it("rejects real credit with a partial field", () => expect(() => calculatedContest(contest, { ...config, totalTeams: 600000 })).toThrow("partial"));
  it("rejects missing API player points", () => expect(() => calculatedContest({ ...contest, final_snapshot: { ...contest.final_snapshot, points: [{ name: "Player 0", pts: 10 }], results: [], capturedAt: "now", dreamPlayerIds: [] } }, config)).toThrow("missing"));
  it("never enables wallet credit for private contests", () => expect(selectedWinning([{ ...contest, private_testing: true }], [{ contestId: "c1", entryIds: ["t1"], config }], "u1").canCredit).toBe(false));
  it("respects an explicitly selected first prize", () => { const d = payoutDistribution({ totalTeams: 100, entryFee: 49, poolPercent: 80, firstPrize: 1000 }); expect(d.tiers[0]?.amount).toBe(1000); expect(d.tiers.reduce((s, t) => s + (t.to - t.from + 1) * t.amount, 0)).toBe(3920); });
});