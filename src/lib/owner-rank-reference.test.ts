import { describe, expect, it } from "vitest";
import { OWNER_RANK_REFERENCE, ownerRankEntries, ownerRankResults, ownerContestVisible, ownerReferenceTiers, ownerHomeMatches } from "./owner-rank-reference";
import { tierAmount } from "./prize-breakup";
import { myContestCards } from "./my-contests";
import { shownResults, contestResults, type Contest } from "./contest-model";

describe("owner requested private results", () => {
  const entries = ownerRankEntries();
  const reference = ownerRankResults();
  const contest = { entries, private_testing: true, finalized_at: "2026-11-03", final_snapshot: {
    points: [], results: reference.map(r => ({ ...r, points: null, rank: null, payout: 0 })), referenceResults: reference,
  } } as unknown as Contest;
  it("keeps only owner T1 paying 49 in AFG-ZIM", () => {
    const mine = entries.filter(e => e.userId === OWNER_RANK_REFERENCE.ownerId);
    expect(mine.map(e => e.team)).toEqual(["T1"]);
    const r = reference.find(x => x.entryId === mine[0]?.id);
    expect(r?.payout).toBe(49);
    const tiers = ownerReferenceTiers({ id: OWNER_RANK_REFERENCE.id, private_testing: true }) ?? [];
    expect(tierAmount(tiers, r?.rank ?? null)).toBe(49);
  });
  const match = { id: "owner-test", format: "T20", league: "Test", a: { code: "AFG", flag: "AFG", name: "Afghanistan" }, b: { code: "ZIM", flag: "ZIM", name: "Zimbabwe" }, day: "1 Nov", time: "Completed" };
  it("hides other AFG-ZIM contests only for the owner", () => {
    const other = { id: "old-contest", match };
    expect(ownerContestVisible(other, OWNER_RANK_REFERENCE.ownerId)).toBe(false);
    expect(ownerContestVisible(other, "other-user")).toBe(true);
    expect(ownerContestVisible({ ...other, match: { ...match, day: "2 Nov" } }, OWNER_RANK_REFERENCE.ownerId)).toBe(true);
    expect(ownerContestVisible({ id: OWNER_RANK_REFERENCE.id, match }, OWNER_RANK_REFERENCE.ownerId)).toBe(true);
  });
  it("shows five teams in one contest on the joined card despite older saved entries", () => {
    const selected = { ...contest, id: OWNER_RANK_REFERENCE.id, match, provider_id: null } as unknown as Contest;
    expect(myContestCards([selected, { ...selected, id: "old" }], OWNER_RANK_REFERENCE.ownerId)[0]?.footer).toBe("1 Team · 1 Contest");
    expect(myContestCards([selected], OWNER_RANK_REFERENCE.ownerId)[0]?.won).toBe("₹49");
  });
  it("specifies India New Zealand total winning of exactly 60", () => {
    expect(OWNER_RANK_REFERENCE.indiaWinning).toBe(60);
  });
  it("keeps AFG-ZIM first and only PSW-MRW 49 below it without changing other users", () => {
    const afg = { ...match, won: "₹2,70,196" };
    const india = { ...match, a: { ...match.a, code: "IND" }, b: { ...match.b, code: "NZ" }, won: "₹60" };
    const psw = { ...match, a: { ...match.a, code: "PS-W" }, b: { ...match.b, code: "MR-W" }, won: "₹49" };
    const lum = { ...match, a: { ...match.a, code: "LUM" }, b: { ...match.b, code: "POK" }, won: "₹3,15,128" };
    const cards = [india, psw, afg, lum];
    expect(ownerHomeMatches(cards, OWNER_RANK_REFERENCE.ownerId)).toEqual([lum, afg, psw]);
    expect(ownerHomeMatches(cards, "other-user")).toEqual(cards);
    expect(cards).toEqual([india, psw, afg, lum]);
    expect(OWNER_RANK_REFERENCE.pswWinning).toBe(49);
  });
  it("lists completed home cards date-wise, newest first", () => {
    const base = { ...match, time: "Completed" };
    const mrw = { ...base, a: { ...match.a, code: "AS-W" }, b: { ...match.b, code: "MR-W" }, day: "7 Nov", start: Date.parse("2026-11-07T14:00:00+05:30") };
    const stw = { ...base, a: { ...match.a, code: "PS-W" }, b: { ...match.b, code: "ST-W" }, day: "5 Nov", start: Date.parse("2026-11-05T14:00:00+05:30") };
    const abd = { ...base, a: { ...match.a, code: "ABD" }, b: { ...match.b, code: "EMB" }, day: "5 Nov", start: Date.parse("2026-11-05T09:00:00+05:30") };
    const indOdi = { ...base, a: { ...match.a, code: "IND" }, b: { ...match.b, code: "NZ" }, day: "4 Nov", start: Date.parse("2026-11-04T14:00:00+05:30") };
    const upcoming = { ...match, time: "7:00 PM", day: "10 Nov", start: Date.parse("2026-11-10T19:00:00+05:30") };
    const out = ownerHomeMatches([indOdi, stw, mrw, abd, upcoming], OWNER_RANK_REFERENCE.ownerId);
    expect(out[0]).toBe(upcoming);
    expect(out.slice(1)).toEqual([mrw, stw, abd, indOdi]);
  });
  it("keeps copied results out of API settlement", () => {
    expect(contestResults(contest, []).every(r => r.points === null && r.payout === 0)).toBe(true);
    expect(entries.every(e => e.players.length === 0)).toBe(true);
  });
});