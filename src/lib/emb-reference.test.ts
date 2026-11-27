import { describe, expect, it } from "vitest";
import { EMB_REFERENCE, EMB_TIERS, embEntries, embFirstTeam, embResults } from "./emb-reference";
import { contribution } from "./contest-model";
import { tierAmount } from "./prize-breakup";

describe("owner EMB-EMR reference", () => {
  const entries = embEntries("owner");
  const results = embResults();
  it("puts the owner's only team at rank 1 with ₹1,20,000", () => {
    const mine = entries.filter(e => e.userId === "owner");
    expect(mine).toHaveLength(1);
    expect(results.find(r => r.entryId === mine[0]!.id)).toMatchObject({ rank: 1, payout: 120000, points: 789 });
    expect(EMB_REFERENCE.winning).toBe(120000);
  });
  it("shares tied rank 3 prizes (₹20,000 + ₹10,000) equally", () => {
    expect(results.filter(r => r.rank === 3).map(r => r.payout)).toEqual([15000, 15000]);
    expect((tierAmount(EMB_TIERS, 3) ?? 0) + (tierAmount(EMB_TIERS, 4) ?? 0)).toBe(30000);
  });
  it("rebuilds the screenshot roster to 789 points", () => {
    const ref = embFirstTeam(EMB_REFERENCE.id, entries[0]!, ["Emirates Blues", "Emirates Red"])!;
    const pts = ref.entry.players.map(p => contribution(ref.entry, p, ref.scores)?.effective ?? 0);
    expect(pts).toEqual([20, 118, 41, 74, 87, 34, 88, 63, 122, 31, 111]);
    expect(pts.reduce((a, b) => a + b, 0)).toBe(789);
    expect(ref.dreamIds).toHaveLength(8);
    expect(embFirstTeam(EMB_REFERENCE.id, entries[1]!, ["a", "b"])).toBeNull();
  });
});
