import { expect, it } from "vitest";
import {
  RDCYLS13_OWNER,
  RDCYLS13_OWNER_EXTRAS,
  RDCYLS13_OWNER_TIERS,
  rdcyls13OwnerEntries,
  rdcyls13OwnerResults,
  rdcyls13OwnerTeam,
} from "./rdcyls13-owner-reference";
it("eleven owner teams: T11 rank 1 ₹338400, two ₹60 and eight ₹49, total ₹338912", () => {
  const mine = rdcyls13OwnerEntries("owner").filter((e) => e.userId === "owner");
  expect(mine).toHaveLength(11);
  expect(rdcyls13OwnerResults()[0]).toEqual({
    entryId: "owner-rdcyls13-rank-0",
    points: 933.5,
    rank: 1,
    payout: 338400,
  });
  expect(RDCYLS13_OWNER_EXTRAS.filter((e) => e.payout === 60)).toHaveLength(2);
  expect(RDCYLS13_OWNER_EXTRAS.filter((e) => e.payout === 49)).toHaveLength(8);
  expect(338400 + RDCYLS13_OWNER_EXTRAS.reduce((s, e) => s + e.payout, 0)).toBe(338912);
  expect(RDCYLS13_OWNER.total).toBe(338912);
  for (const x of RDCYLS13_OWNER_EXTRAS)
    expect(RDCYLS13_OWNER_TIERS.find((t) => x.rank >= t.from && x.rank <= t.to)?.amount).toBe(
      x.payout,
    );
  expect(mine.every((e) => e.players.length === 0)).toBe(true);
});
it("screenshot T11 totals 933.5, King C, Janat VC, nine DT", () => {
  const e = rdcyls13OwnerEntries("owner")[0];
  if (!e) throw new Error("No T11");
  const t = rdcyls13OwnerTeam(RDCYLS13_OWNER.id, e, ["Royal Desert Champions", "Yas Lions"]);
  if (!t) throw new Error("No team");
  expect(t.entry.players).toHaveLength(11);
  expect(t.entry.players.find((p) => p.id === t.entry.captain)?.name).toBe("B King");
  expect(t.entry.players.find((p) => p.id === t.entry.viceCaptain)?.name).toBe("K Janat");
  expect(t.scores.reduce((s, p, i) => s + p.pts * (i === 3 ? 2 : i === 6 ? 1.5 : 1), 0)).toBe(
    933.5,
  );
  expect(t.dreamIds).toHaveLength(9);
  expect(
    rdcyls13OwnerTeam(RDCYLS13_OWNER.id, { ...e, id: "owner-rdcyls13-t1" }, ["RDC", "YLS"]),
  ).toBeNull();
});
