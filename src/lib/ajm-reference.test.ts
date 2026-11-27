import { describe, expect, it } from "vitest";
import { AJM_REFERENCE, AJM_TIERS, ajmEntries, ajmFirstTeam, ajmResults } from "./ajm-reference";
import { contribution, shownResults, type Contest } from "./contest-model";
import { tierAmount } from "./prize-breakup";

describe("owner AJM-DUB reference", () => {
  const entries = ajmEntries("owner");
  const results = ajmResults();
  it("keeps T3 at rank 1 and includes T1 ₹49 and T2 ₹60", () => {
    const mine = entries.filter(e => e.userId === "owner");
    expect(mine.map(e => e.team)).toEqual(["T3", "T1", "T2"]);
    expect(results.find(r => r.entryId === "owner-ajm-rank-0")).toMatchObject({ rank: 1, payout: 192684.8, points: 1118.5 });
    expect(results.find(r => r.entryId === "owner-ajm-t1")).toEqual({ entryId: "owner-ajm-t1", points: 742.5, rank: 8500, payout: 49 });
    expect(results.find(r => r.entryId === "owner-ajm-t2")).toEqual({ entryId: "owner-ajm-t2", points: 816, rank: 3200, payout: 60 });
    expect(tierAmount(AJM_TIERS, 1)).toBe(AJM_REFERENCE.winning);
  });
  it("shares tied rank 13 prizes equally (₹600 each)", () => {
    expect(results.filter(r => r.rank === 13).map(r => r.payout)).toEqual([600, 600]);
  });
  it("shows owner-only sample points at ranks within the ₹49 and ₹60 bands without changing frozen results", () => {
    const contest = { id: AJM_REFERENCE.id, private_testing: true, finalized_at: "2026-11-04", entries,
      prize: AJM_REFERENCE.prize, final_snapshot: { results, points: [] } } as unknown as Contest;
    const shown = shownResults(contest, [], { userId: "owner" });
    expect(shown.find(r => r.entryId === "owner-ajm-t1")).toEqual({ entryId: "owner-ajm-t1", points: 742.5, rank: 8500, payout: 49 });
    expect(shown.find(r => r.entryId === "owner-ajm-t2")).toEqual({ entryId: "owner-ajm-t2", points: 816, rank: 3200, payout: 60 });
    for (const id of ["owner-ajm-t1", "owner-ajm-t2"]) {
      const row = shown.find(r => r.entryId === id);
      expect(tierAmount(AJM_TIERS, row?.rank ?? null)).toBe(row?.payout);
    }
    expect(shownResults(contest, [], { userId: "other" })).toEqual(results);
    expect(contest.final_snapshot?.results).toEqual(ajmResults());
  });
  it("rebuilds the screenshot roster to 1118.5 points", () => {
    const owner = entries[0];
    if (!owner) throw new Error("Missing T3");
    const ref = ajmFirstTeam(AJM_REFERENCE.id, owner, ["Ajman", "Dubai"]);
    if (!ref) throw new Error("Missing T3 roster");
    const pts = ref.entry.players.map(p => contribution(ref.entry, p, ref.scores)?.effective ?? 0);
    expect(pts).toEqual([93, 91, 374, 68, 36, 44, 123, 114, 67, 76.5, 32]);
    expect(pts.reduce((a, b) => a + b, 0)).toBe(1118.5);
    expect(ref.dreamIds).toHaveLength(9);
    const other = entries[1];
    if (!other) throw new Error("Missing competitor");
    expect(ajmFirstTeam(AJM_REFERENCE.id, other, ["a", "b"])).toBeNull();
  });
});
