import { describe, expect, it } from "vitest";
import { myContestCards, currentContestCards } from "./my-contests";
import type { Contest } from "./contest-model";
import { megaKey } from "./mega";
import { YLS_REFERENCE } from "./yls-reference";
import { OWNER_RANK_REFERENCE } from "./owner-rank-reference";
import { INDNZ_FIRST_TEAM_USER, INDNZ_NEXT_FIRST_TEAM_USER, INDNZ_LIVE_REFERENCE } from "./indnz-live-reference";
const match = { id: "saved", providerId: "provider", format: "T20", league: "WBBL", a: { code: "AS-W", name: "Adelaide", flag: "AUS" as const }, b: { code: "MS-W", name: "Melbourne", flag: "AUS" as const }, day: "31 Oct", time: "10:00", start: 1000 };
const contest = { id: "contest", match, provider_id: "provider", entries: [{ id: "mine", userId: "owner" }, { id: "other", userId: "other" }], final_snapshot: null, finalized_at: null } as unknown as Contest;
describe("joined live matches", () => {
  it("opens the saved YLS–EME reference contest from its home card instead of deriving a date key", () => {
    const saved = { ...contest, id: YLS_REFERENCE.id, match_key: "owner-yls-eme-reference", match: { ...match, id: "owner-yls-completed", a: { ...match.a, code: "YLS" }, b: { ...match.b, code: "EME" }, day: "9 Nov", start: undefined, time: "Completed" }, entries: [{ ...contest.entries[0], userId: OWNER_RANK_REFERENCE.ownerId }], finalized_at: "2026-11-09T03:00:00Z" } as unknown as Contest;
    const card = myContestCards([saved], OWNER_RANK_REFERENCE.ownerId)[0];
    expect(card).toBeDefined();
    if (!card) throw new Error("Missing saved match card");
    expect(megaKey(card)).toBe("owner-yls-eme-reference");
    expect(megaKey(JSON.parse(JSON.stringify(card)))).toBe(saved.match_key);
  });
  it("shows ₹1.22 Crores on approved IND–NZ participant cards without changing stored prize", () => {
    for (const userId of [INDNZ_FIRST_TEAM_USER, INDNZ_NEXT_FIRST_TEAM_USER]) {
      const saved = { ...contest, id: INDNZ_LIVE_REFERENCE.contestId, private_testing: true, prize: "₹1.49 Crores", entries: [{ ...contest.entries[0], id: "mega-reference", userId }] } as Contest;
      expect(myContestCards([saved], userId, 2000)[0]?.prize).toBe("₹1.22 Crores");
      expect(saved.prize).toBe("₹1.49 Crores");
    }
  });
  it("shows one upcoming team in one contest only for its joined user before lineup", () => {
    const cards = myContestCards([contest], "owner", 0);
    expect(cards[0]?.stage).toBe("Upcoming");
    expect(cards[0]?.footer).toBe("1 Team · 1 Contest");
    expect(cards[0]?.won).toBeUndefined();
    expect(myContestCards([contest], "unjoined", 0)).toEqual([]);
  });
  it("shows only ₹49 completed winning from private presentation without changing actual payouts", () => {
    const saved = { ...contest, private_testing: true, finalized_at: "final", final_snapshot: {
      points: [], dreamPlayerIds: [], capturedAt: "final",
      results: [{ entryId: "mine", points: 867, rank: 3, payout: 80000 }],
      referenceResults: [{ entryId: "mine", points: 1090, rank: 3, payout: 49 }],
    } } as Contest;
    expect(myContestCards([saved], "owner")[0]?.won).toBe("₹49");
    expect(saved.final_snapshot?.results[0]?.payout).toBe(80000);
  });
  it("shows joined started match as Live with its provider identity", () => {
    const cards = myContestCards([contest], "owner", 2000);
    expect(cards[0]?.stage).toBe("Live");
    expect(cards[0]?.time).toBe("Live");
    expect(cards[0]?.providerId).toBe("provider");
    expect(cards[0]?.footer).toBe("1 Team · 1 Contest");
    expect(myContestCards([contest], "unjoined", 2000)).toEqual([]);
  });
  it("uses the live feed status for an upcoming joined match", () => {
    const cards = myContestCards([contest], "owner", 0);
    const current = currentContestCards(cards, [{ ...match, id: "provider", time: "Live", score: { a: "108/1 (14.4)" } }]);
    expect(current[0]?.stage).toBe("Live");
    expect(current[0]?.score?.a).toBe("108/1 (14.4)");
  });
  it("keeps finalized contests completed even if feed is stale", () => {
    const cards = myContestCards([{ ...contest, finalized_at: "final" }], "owner", 2000);
    expect(currentContestCards(cards, [{ ...match, time: "Live" }])[0]?.stage).toBe("Completed");
  });
  it("uses the saved live contest mega instead of the feed estimate", () => {
    expect(myContestCards([{ ...contest, prize: "₹37.29 Lakhs", match: { ...match, prize: "₹40 Lakhs" } }], "owner", 2000)[0]?.prize).toBe("₹37.29 Lakhs");
  });
});
import { myContestCards as cardsForCount } from "./my-contests";
it("counts the same saved team joined in two contests as one team", () => {
  const match = { id: "x", format: "T20", league: "L", a: { code: "AFG", name: "Afghanistan", flag: "AFG" }, b: { code: "ZIM", name: "Zimbabwe", flag: "ZIM" }, day: "Today", time: "Live", start: 1 } as never;
  const entry = (id: string, team: string) => ({ id, team, userId: "u", user: "U", code: "", players: [], captain: "", viceCaptain: "" });
  const c = (id: string, entries: ReturnType<typeof entry>[]) => ({ id, match, provider_id: null, entries, final_snapshot: null, finalized_at: null }) as never;
  const [card] = cardsForCount([c("a", [entry("1", "T1")]), c("b", [entry("2", "T1")])], "u", 2);
  expect(card?.footer).toBe("1 Team · 2 Contests");
});
