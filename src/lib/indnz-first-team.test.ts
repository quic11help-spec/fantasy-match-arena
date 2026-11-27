import { expect, it } from "vitest";
import type { Contest, ContestEntry, ContestResult } from "./contest-model";
import { INDNZ_FIRST_TEAM_USER, INDNZ_NEXT_FIRST_TEAM_USER, INDNZ_LIVE_REFERENCE, indnzFourTeamDisplay, viewerEntryIds } from "./indnz-live-reference";
import { currentWinningSummary } from "./live-results";

const entry: ContestEntry = { id: "mega-requested", userId: INDNZ_FIRST_TEAM_USER, user: "User661599", code: "MC8ZP", team: "T1", players: [], captain: "c", viceCaptain: "v" };
const contest = { id: INDNZ_LIVE_REFERENCE.contestId, private_testing: true, entries: [entry] } as Contest;
const results: ContestResult[] = [{ entryId: "other", points: 1100, rank: 1, payout: 1888688 }, { entryId: entry.id, points: 1013.5, rank: 293491, payout: 0 }];
it("shows the requested account T1 at first rank without changing its API points", () => {
  const before = structuredClone(results);
  const shown = indnzFourTeamDisplay(contest, results, INDNZ_FIRST_TEAM_USER);
  expect(shown[1]).toEqual({ entryId: entry.id, points: 1013.5, rank: 1, payout: 1888688 });
  expect(shown[0]?.rank).toBe(2);
  expect(results).toEqual(before);
});
it("includes only its own team in Currently Winning and yellow-row ownership", () => {
  expect([...viewerEntryIds(contest, INDNZ_FIRST_TEAM_USER)]).toEqual([entry.id]);
  expect(currentWinningSummary([{ contest, results: indnzFourTeamDisplay(contest, results, INDNZ_FIRST_TEAM_USER) }], INDNZ_FIRST_TEAM_USER).amount).toBe(1888688);
});
it("never promotes another viewer, a public contest or a different private contest", () => {
  expect(indnzFourTeamDisplay(contest, results, "other")).toBe(results);
  expect(indnzFourTeamDisplay({ ...contest, private_testing: false }, results, INDNZ_FIRST_TEAM_USER)).toBe(results);
  expect(indnzFourTeamDisplay({ ...contest, id: "other" }, results, INDNZ_FIRST_TEAM_USER)).toBe(results);
});
it("does not invent points or rank when points are unavailable", () => {
  const unavailable = results.map(r => ({ ...r, points: null, rank: null, payout: null }));
  expect(indnzFourTeamDisplay(contest, unavailable, INDNZ_FIRST_TEAM_USER)).toBe(unavailable);
});
it("shows 7806036496 T1 at #1 with the full ₹18,88,688 total without changing points or other viewers", () => {
  const own = { ...entry, userId: INDNZ_NEXT_FIRST_TEAM_USER, user: "User486779JH", code: "9R2NO" };
  const nextContest = { ...contest, entries: [own] };
  const before = structuredClone(results);
  const shown = indnzFourTeamDisplay(nextContest, results, INDNZ_NEXT_FIRST_TEAM_USER);
  expect(shown[1]).toEqual({ entryId: own.id, points: 1013.5, rank: 1, payout: 1888688 });
  expect(currentWinningSummary([{ contest: nextContest, results: shown }], INDNZ_NEXT_FIRST_TEAM_USER).amount).toBe(1888688);
  expect([...viewerEntryIds(nextContest, INDNZ_NEXT_FIRST_TEAM_USER)]).toEqual([own.id]);
  expect(indnzFourTeamDisplay(nextContest, results, "other")).toBe(results);
  expect(results).toEqual(before);
});it("7806036496 T1 tied on top API points stays #1 with ₹18,88,688 and the tied team takes #2 ₹6,20,000", () => {
  const own = { ...entry, id: "mega-37", userId: INDNZ_NEXT_FIRST_TEAM_USER, user: "User486779JH", code: "9R2NO" };
  const tiedContest = { ...contest, entries: [own] };
  const tiedResults: ContestResult[] = [{ entryId: "mega-36", points: 1141, rank: 1, payout: 1254344 }, { entryId: own.id, points: 1141, rank: 1, payout: 1254344 }, { entryId: "low", points: 900, rank: 3, payout: 300000 }];
  const shown = indnzFourTeamDisplay(tiedContest, tiedResults, INDNZ_NEXT_FIRST_TEAM_USER);
  expect(shown.find(r => r.entryId === own.id)).toEqual({ entryId: own.id, points: 1141, rank: 1, payout: 1888688 });
  expect(shown.find(r => r.entryId === "mega-36")).toEqual({ entryId: "mega-36", points: 1141, rank: 2, payout: 620000 });
  expect(shown.find(r => r.entryId === "low")?.rank).toBe(3);
});
