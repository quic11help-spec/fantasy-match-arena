import { describe, expect, it } from "vitest";
import { INDNZ_FOUR_TEAM_USER, INDNZ_PREVIEW_USER, INDNZ_LIVE_REFERENCE, indnzFourTeamDisplay, indnzLiveReference, viewerEntryIds } from "./indnz-live-reference";
import type { Contest, ContestEntry, ContestResult } from "./contest-model";
import { currentWinningSummary } from "./live-results";
import { participantBoardTeams } from "./team-access";

const entries: ContestEntry[] = Array.from({ length: 4 }, (_, i) => ({ id: `mega-${i}`, userId: INDNZ_FOUR_TEAM_USER, user: "User461292", code: "6YJYB", team: `T${i + 1}`, players: [], captain: "c", viceCaptain: "v" }));
const contest = { id: INDNZ_LIVE_REFERENCE.contestId, private_testing: true, entries } as Contest;
const results: ContestResult[] = entries.map((e, i) => ({ entryId: e.id, points: 390 - i * 40, rank: i + 2, payout: 0 }));
describe("requested four-team account presentation", () => {
  it("does not include another participant's team in this account's winning", () => {
    const other = { ...entries[0], id: "mega-other", userId: INDNZ_PREVIEW_USER } as ContestEntry;
    expect([...viewerEntryIds({ ...contest, entries: [...entries, other] }, INDNZ_FOUR_TEAM_USER)]).toEqual(entries.map(e => e.id));
  });
  it("allows the requested participant reference", () => expect(indnzLiveReference(contest, INDNZ_FOUR_TEAM_USER)).toBe(INDNZ_LIVE_REFERENCE));
  it("shows T1 first with the contest first prize", () => expect(indnzFourTeamDisplay(contest, results, INDNZ_FOUR_TEAM_USER)[0]).toEqual({ ...results[0], rank: 1, payout: 1888688 }));
  it("shows each of the other three teams with 49 winnings at distinct ranks", () => {
    const rows = indnzFourTeamDisplay(contest, results, INDNZ_FOUR_TEAM_USER).slice(1);
    expect(rows.map(r => r.payout)).toEqual([49, 49, 49]);
    expect(rows.map(r => r.rank)).toEqual([78820, 114482, 153640]);
  });
  it("totals all four reference prizes in Currently Winning", () => expect(currentWinningSummary([{ contest, results: indnzFourTeamDisplay(contest, results, INDNZ_FOUR_TEAM_USER) }], INDNZ_FOUR_TEAM_USER)).toEqual({ amount: 1888835, contests: 1, unavailable: false }));
  it("does not mutate API results or apply to other viewers or public contests", () => {
    const before = structuredClone(results);
    indnzFourTeamDisplay(contest, results, INDNZ_FOUR_TEAM_USER);
    expect(results).toEqual(before);
    expect(indnzFourTeamDisplay(contest, results, "other")).toBe(results);
    expect(indnzFourTeamDisplay({ ...contest, private_testing: false }, results, INDNZ_FOUR_TEAM_USER)).toBe(results);
  });
  it("does not invent points when the API is unavailable", () => {
    const unavailable = results.map(r => ({ ...r, points: null, rank: null, payout: null }));
    expect(indnzFourTeamDisplay(contest, unavailable, INDNZ_FOUR_TEAM_USER)).toEqual(unavailable);
  });
  it("keeps four owned teams open within the twenty-roster limit", () => {
    const field = Array.from({ length: 30 }, (_, i) => ({ entryId: `field-${i}`, rank: i + 1, points: 400 - i, payout: 0 }));
    const selected = participantBoardTeams([...field, ...results], new Set(entries.map(e => e.id)));
    expect(selected).toHaveLength(20);
    expect(selected.filter(r => entries.some(e => e.id === r.entryId))).toHaveLength(4);
  });
});