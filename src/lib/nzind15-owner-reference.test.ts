import { fillTierGaps } from './fill-tier-gaps';
import { describe, it, expect } from "vitest";
import {
  NZIND15_OWNER,
  NZIND15_EXTRAS,
  NZIND15_OWNER_TIERS,
  nzind15OwnerEntries,
  nzind15OwnerResults,
  nzind15OwnerTeam,
} from "./nzind15-owner-reference";
import { contribution, joinedContestSize } from "./contest-model";
import {
  ownerContestVisible,
  ownerHomeMatches,
  ownerReferenceTiers,
  OWNER_RANK_REFERENCE,
} from "./owner-rank-reference";
describe("NZ IND T32 screenshot correction", () => {
  const entries = nzind15OwnerEntries("owner");
  const winner = entries.find((e) => e.userId === "owner" && e.team === "T32");
  it("T32 is first with 1609 points and 1776320 winning", () =>
    expect(nzind15OwnerResults().find((r) => r.entryId === winner?.id)).toMatchObject({
      rank: 1,
      points: 1609,
      payout: 1776320,
    }));
  it("has exactly 32 owner teams, with 11 x100, 10 x60 and 10 x49 extras", () => {
    expect(entries.filter((e) => e.userId === "owner")).toHaveLength(32);
    expect(NZIND15_EXTRAS.filter((e) => e.payout === 100)).toHaveLength(11);
    expect(NZIND15_EXTRAS.filter((e) => e.payout === 60)).toHaveLength(10);
    expect(NZIND15_EXTRAS.filter((e) => e.payout === 49)).toHaveLength(10);
    for (const extra of NZIND15_EXTRAS) {
      expect(
        NZIND15_OWNER_TIERS.find((t) => extra.rank >= t.from && extra.rank <= t.to)?.amount,
      ).toBe(extra.payout);
    }
  });
  it("total is only new winning 1778510, with no losses", () =>
    expect(NZIND15_OWNER.total).toBe(1776320 + 11 * 100 + 10 * 60 + 10 * 49));
  it("extra teams never expose a roster", () => {
    for (const entry of entries.filter((e) => e.userId === "owner" && e.team !== "T32")) {
      expect(entry.players).toEqual([]);
      expect(nzind15OwnerTeam(NZIND15_OWNER.id, entry, ["NZ", "IND"])).toBeNull();
    }
  });
  it("keeps screenshot order, all eleven DT, Singh captain and Patel vice", () => {
    if (!winner) throw new Error("Missing winner");
    const team = nzind15OwnerTeam(NZIND15_OWNER.id, winner, ["NZ", "IND"]);
    if (!team) throw new Error("Missing roster");
    expect(team.entry.players.map((p) => p.name)).toEqual([
      "I Kishan",
      "W Young",
      "M Santner",
      "M Bracewell",
      "A Patel",
      "M Siraj",
      "A Singh",
      "J Duffy",
      "Y Thakur",
      "A Nabi",
      "M Fisher",
    ]);
    expect(team.entry.players.find((p) => p.id === team.entry.captain)?.name).toBe("A Singh");
    expect(team.entry.players.find((p) => p.id === team.entry.viceCaptain)?.name).toBe("A Patel");
    expect(team.dreamIds).toHaveLength(11);
    expect(
      team.entry.players.reduce(
        (s, p) => s + (contribution(team.entry, p, team.scores)?.effective ?? 0),
        0,
      ),
    ).toBe(1609);
  });
  it("registers size, prizes and owner list without hiding other users", () => {
    const match = {
      a: { code: "NZ" },
      b: { code: "IND" },
      day: "15 Nov",
      time: "Completed",
      start: 1794724200000,
    };
    expect(ownerContestVisible({ id: "other", match }, OWNER_RANK_REFERENCE.ownerId)).toBe(false);
    expect(ownerContestVisible({ id: "other", match }, "other-user")).toBe(true);
    expect(ownerHomeMatches([match], OWNER_RANK_REFERENCE.ownerId)).toEqual([match]);
    expect(ownerReferenceTiers({ id: NZIND15_OWNER.id, private_testing: true })).toEqual(fillTierGaps(NZIND15_OWNER_TIERS));
  });
});
