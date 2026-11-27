import { expect, it } from "vitest";
import { PSWASW14_OWNER, PSWASW14_OWNER_TIERS, pswasw14OwnerEntries, pswasw14OwnerResults, pswasw14OwnerTeam } from "./pswasw14-owner-reference";
it("owner T2 rank 2, 1,162.5 pts, ₹2,70,000; wallet total only this winning", () => {
  const mine = pswasw14OwnerEntries("o").filter((e) => e.userId === "o");
  expect(mine.map((e) => e.team)).toEqual(["T2", "T1"]);
  expect(pswasw14OwnerResults().find((r) => r.entryId === mine[0]!.id)).toEqual({ entryId: "owner-pswasw14-rank-1", points: 1162.5, rank: 2, payout: 270000 });
  expect(pswasw14OwnerResults().find((r) => r.entryId === "owner-pswasw14-t1")).toEqual({ entryId: "owner-pswasw14-t1", points: 620, rank: 24500, payout: 49 });
  expect(mine.find((e) => e.team === "T1")?.players).toEqual([]);
  expect(PSWASW14_OWNER.total).toBe(270049);
  expect(PSWASW14_OWNER_TIERS.find((t) => t.from === 2)?.amount).toBe(270000);
  expect(pswasw14OwnerResults().map((r) => r.rank)).toEqual([1, 2, 3, 4, 5, 6, 6, 8, 24500]);
});
it("team totals 1,162.5 with Mushangwe C, Devine VC, eight DT", () => {
  const e = pswasw14OwnerEntries("o")[1]!;
  const t = pswasw14OwnerTeam(PSWASW14_OWNER.id, e, ["PS-W", "AS-W"])!;
  expect(t.entry.players).toHaveLength(11);
  expect(t.entry.players.find((p) => p.id === t.entry.captain)?.name).toBe("A Mushangwe");
  expect(t.entry.players.find((p) => p.id === t.entry.viceCaptain)?.name).toBe("S Devine");
  expect(t.scores.reduce((s, p, i) => s + p.pts * (i === 8 ? 2 : i === 4 ? 1.5 : 1), 0)).toBe(1162.5);
  expect(t.dreamIds).toHaveLength(8);
  expect(pswasw14OwnerTeam(PSWASW14_OWNER.id, pswasw14OwnerEntries("o")[0]!, ["PS-W", "AS-W"])).toBeNull();
});
