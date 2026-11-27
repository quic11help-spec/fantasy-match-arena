import { expect, it } from "vitest";
import { ABAEME14_OWNER, abaeme14OwnerEntries, abaeme14OwnerResults, abaeme14OwnerTeam } from "./abaeme14-owner-reference";
it("owner T4 rank 1 ₹3,17,702.4; T1/T2/T3 ₹49; wallet only these winnings", () => {
  const mine = abaeme14OwnerEntries("o").filter((e) => e.userId === "o");
  expect(mine.map((e) => e.team)).toEqual(["T4", "T1", "T2", "T3"]);
  const r = abaeme14OwnerResults();
  expect(r.find((x) => x.entryId === mine[0]!.id)).toMatchObject({ points: 1095, rank: 1, payout: 317702.4 });
  expect(mine.slice(1).map((e) => r.find((x) => x.entryId === e.id)!.payout)).toEqual([49, 49, 49]);
  expect(ABAEME14_OWNER.total).toBeCloseTo(317702.4 + 3 * 49);
});
it("team totals 1,095 with C Green C, D Wiese VC", () => {
  const t = abaeme14OwnerTeam(ABAEME14_OWNER.id, abaeme14OwnerEntries("o")[0]!, ["ABA", "EME"])!;
  expect(t.entry.players).toHaveLength(11);
  expect(t.entry.players.find((p) => p.id === t.entry.captain)?.name).toBe("C Green");
  expect(t.entry.players.find((p) => p.id === t.entry.viceCaptain)?.name).toBe("D Wiese");
  expect(t.scores.reduce((s, p, i) => s + p.pts * (i === 2 ? 2 : i === 4 ? 1.5 : 1), 0)).toBe(1095);
});
