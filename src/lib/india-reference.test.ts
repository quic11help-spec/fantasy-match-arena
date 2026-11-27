import { describe, expect, it } from "vitest";
import { INDIA_REFERENCE, indiaReferenceEntries, indiaReferenceResults } from "./india-reference";
import { shownResults, contestResults, type Contest } from "./contest-model";

describe("owner India–NZ screenshot test", () => {
  const entries = indiaReferenceEntries();
  const results = indiaReferenceResults();
  const c: Contest = { id: INDIA_REFERENCE.id, match_key: "IND-NZ@2026-11-01", provider_id: null,
    match: INDIA_REFERENCE.match, title: "Guaranteed", entry_fee: 49, total_spots: INDIA_REFERENCE.spots,
    entries, private_testing: true, finalized_at: "2026-11-01", prize: INDIA_REFERENCE.prize,
    final_snapshot: { points: [], dreamPlayerIds: [], capturedAt: "2026-11-01", results: results.map(r => ({ ...r, points: null, rank: null, payout: 0 })), referenceResults: results } };
  it("sets the test balance to first prize plus the two 49 winnings, not the old balance", () => {
    expect(results.find(r => r.rank === 1)?.payout).toBe(3493920);
    expect(INDIA_REFERENCE.balance).toBe(3494018);
    expect(results.slice(0, 3).reduce((s, r) => s + (r.payout ?? 0), 0)).toBe(INDIA_REFERENCE.balance);
  });
  it("contains exactly three owner teams T1, T2 and T3", () => {
    expect(entries.filter(e => e.userId === INDIA_REFERENCE.ownerId).map(e => e.team).sort()).toEqual(["T1", "T2", "T3"]);
  });
  it("shows T3 at first rank with exactly 1390.5 points", () => {
    expect(shownResults(c, []).find(r => r.entryId === entries[0]?.id)).toEqual({ entryId: "india-reference-0", points: 1390.5, rank: 1, payout: 3493920 });
  });
  it("places T2 and T1 inside the 49 prize band (ranks 81,006-274,325)", () => {
    for (const r of [results[1], results[2]]) {
      expect(r?.payout).toBe(49);
      expect(r!.rank!).toBeGreaterThanOrEqual(81006);
      expect(r!.rank!).toBeLessThanOrEqual(274325);
    }
    expect(results[1]?.points).toBe(1018.5);
    expect(results[2]?.points).toBe(962);
  });
  it("does not invent API results or player selections", () => {
    expect(contestResults(c, []).every(r => r.points === null && r.payout === 0)).toBe(true);
    expect(entries.every(e => e.players.length === 0)).toBe(true);
  });
});