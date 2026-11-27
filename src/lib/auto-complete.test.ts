import { describe, expect, it } from "vitest";
import { currentContestCards, type MyContestMatch } from "./my-contests";
import { ownerHomeMatches, OWNER_RANK_REFERENCE } from "./owner-rank-reference";

const base = { id: "my-1", format: "ODI", league: "", a: { code: "NZ", name: "New Zealand", flag: "NZ" }, b: { code: "IND", name: "India", flag: "IN" }, day: "7 Nov" } as unknown as MyContestMatch;

describe("automatic completion presentation", () => {
  it("shows In Review once a started match leaves the live feed before it is frozen", () => {
    const card = { ...base, time: "Live", stage: "Live", start: Date.now() - 5 * 3600_000 } as MyContestMatch;
    const other = { ...base, id: "x", a: { code: "AUS", name: "Australia", flag: "AU" }, b: { code: "ENG", name: "England", flag: "ENG" }, time: "Live" } as MyContestMatch;
    expect(currentContestCards([card], [other])[0]?.time).toBe("In Review");
  });
  it("keeps Live when the live feed is unavailable", () => {
    const card = { ...base, time: "Live", stage: "Live", start: Date.now() - 5 * 3600_000 } as MyContestMatch;
    expect(currentContestCards([card], [])[0]?.time).toBe("Live");
  });
  it("never puts an old frozen card labelled with its start time at the front of the owner's home", () => {
    const old = { ...base, day: "30 Oct", time: "12:30 PM", stage: "Completed", start: Date.parse("2026-10-30T07:00:00Z") } as MyContestMatch;
    expect(ownerHomeMatches([old], OWNER_RANK_REFERENCE.ownerId)).toEqual([]);
  });
});
