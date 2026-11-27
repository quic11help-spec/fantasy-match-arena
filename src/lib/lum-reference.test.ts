import { describe, expect, it } from "vitest";
import { LUM_REFERENCE, LUM_TIERS, lumEntries, lumResults } from "./lum-reference";
import { tierAmount } from "./prize-breakup";

describe("owner LBL-PKA reference", () => {
  const owner = "owner";
  const mine = lumEntries(owner).filter(e => e.userId === owner);
  const results = lumResults();
  const of = (team: string) => results.find(r => r.entryId === mine.find(e => e.team === team)!.id)!;
  it("keeps the owner's screenshot teams at their real ranks and winnings", () => {
    expect(of("T14")).toMatchObject({ rank: 1, payout: 301888 });
    expect(of("T11")).toMatchObject({ rank: 4, payout: 10000 });
    expect(of("T13")).toMatchObject({ rank: 9, payout: 2000 });
    expect(of("T12")).toMatchObject({ rank: 27, payout: 400 });
    expect(of("T15")).toMatchObject({ rank: 28, payout: 350 });
  });
  it("puts the 10 unseen owner teams (T1-T10) in the ₹49 band", () => {
    const rest = ["T1", "T2", "T3", "T4", "T5", "T6", "T7", "T8", "T9", "T10"].map(of);
    expect(rest.every(r => r.payout === 49 && tierAmount(LUM_TIERS, r.rank) === 49)).toBe(true);
    expect(mine).toHaveLength(15);
  });
  it("totals the owner winning to 315128", () => {
    expect(mine.reduce((s, e) => s + (results.find(r => r.entryId === e.id)!.payout ?? 0), 0)).toBe(LUM_REFERENCE.winning);
    expect(LUM_REFERENCE.winning).toBe(315128);
  });
});
