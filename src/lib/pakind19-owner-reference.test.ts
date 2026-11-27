import { expect, it } from "vitest";
import { PAKIND19_OWNER, pakind19OwnerEntries, pakind19OwnerResults, pakind19OwnerTeam } from "./pakind19-owner-reference";
it("owner T3 rank 1 ₹3,32,896; T1/T2 ₹49; wallet only these winnings", () => {
  const mine = pakind19OwnerEntries("o").filter((e) => e.userId === "o");
  expect(mine.map((e) => e.team)).toEqual(["T3", "T1", "T2"]);
  const r = pakind19OwnerResults();
  expect(r.find((x) => x.entryId === mine[0]!.id)).toEqual({ entryId: "owner-pakind19-rank-0", points: 1766, rank: 1, payout: 332896 });
  expect(r.filter((x) => x.entryId.endsWith("-t1") || x.entryId.endsWith("-t2")).map((x) => x.payout)).toEqual([49, 49]);
  expect(PAKIND19_OWNER.total).toBe(332896 + 49 + 49);
});
it("team totals 1,766 with U Khan C, A Qadir VC", () => {
  const t = pakind19OwnerTeam(PAKIND19_OWNER.id, pakind19OwnerEntries("o")[0]!, ["PAK-U19", "IND-U19"])!;
  expect(t.entry.players).toHaveLength(11);
  expect(t.entry.players.find((p) => p.id === t.entry.captain)?.name).toBe("U Khan");
  expect(t.entry.players.find((p) => p.id === t.entry.viceCaptain)?.name).toBe("A Qadir");
  expect(t.scores.reduce((s, p, i) => s + p.pts * (i === 1 ? 2 : i === 0 ? 1.5 : 1), 0)).toBe(1766);
});
import { ownerUpcomingMatches } from "./owner-upcoming-reference";
import { OWNER_RANK_REFERENCE } from "./owner-rank-reference";
it("23:58 list: NZ–IND first, SS-W–MR-W ₹16.85 Lakhs, AUS–ENG third", () => {
  const list = ownerUpcomingMatches([], OWNER_RANK_REFERENCE.ownerId, Date.parse("2026-11-14T23:59:00+05:30"));
  expect(list.slice(0, 3).map((m) => m.a.code)).toEqual(["NZ", "SS-W", "AUS"]);
  expect(list[1]!.prize).toBe("₹16.85 Lakhs");
});
