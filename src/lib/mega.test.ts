import { describe, expect, it } from "vitest";
import { isMainMatch, megaKey } from "@/lib/mega";
import type { Match } from "@/components/come/MatchCard";

const mk = (a: [string, string], b: [string, string], league = "Some Series"): Match =>
  ({ id: "x", format: "T20", league, a: { code: a[0], name: a[1], flag: "" }, b: { code: b[0], name: b[1], flag: "" }, day: "Today", time: "Live", start: Date.parse("2026-10-30T08:00:00Z") }) as unknown as Match;

describe("main matches only in Live", () => {
  it("preserves saved lookup keys and still derives ordinary provider fixture keys", () => {
    const match = mk(["NZ", "New Zealand"], ["IND", "India"]);
    expect(megaKey({ ...match, matchKey: "saved-contest-fixture" })).toBe("saved-contest-fixture");
    expect(megaKey(match)).toBe("IND-NZ@2026-10-30");
  });
  it("keeps India Women vs Pakistan Women", () => {
    expect(isMainMatch(mk(["INDW", "India Women"], ["PAKW", "Pakistan Women"]))).toBe(true);
  });
  it("keeps any India men's match", () => {
    expect(isMainMatch(mk(["NZ", "New Zealand"], ["IND", "India"]))).toBe(true);
  });
  it("keeps Women's Big Bash", () => {
    expect(isMainMatch(mk(["BHW", "Brisbane Heat Women"], ["SSW", "Sydney Sixers Women"], "Womens Big Bash League 2026"))).toBe(true);
  });
  it("cuts other matches like Bangladesh vs West Indies", () => {
    expect(isMainMatch(mk(["BAN", "Bangladesh"], ["WI", "West Indies"]))).toBe(false);
  });
  it("keeps a match once the admin sets its Mega", () => {
    const m = mk(["BAN", "Bangladesh"], ["WI", "West Indies"]);
    expect(isMainMatch(m, { [megaKey(m)]: "₹50 Lakhs" })).toBe(true);
  });
});
