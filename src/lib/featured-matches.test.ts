import { describe, expect, it } from "vitest";
import { featuredMatches, isFeaturedMatch, isInternational, nationOf } from "@/lib/featured-matches";
import { megaKey } from "@/lib/mega";
import type { Match } from "@/components/come/MatchCard";

const mk = (a: [string, string], b: [string, string], league = "Some Series", extra: Partial<Match> = {}): Match =>
  ({
    id: `${a[0]}-${b[0]}`,
    format: "T20",
    league,
    a: { code: a[0], name: a[1], flag: "" },
    b: { code: b[0], name: b[1], flag: "" },
    day: "Today",
    time: "8:00 PM",
    start: Date.parse("2026-11-08T06:00:00Z"),
    ...extra,
  }) as unknown as Match;

/** Fixtures exactly as the live feed sends them today. */
const junk = [
  mk(["ND", "Northern Districts"], ["OTG", "Otago"], "10th Match"),
  mk(["WEL", "Wellington"], ["AKL", "Auckland"], "11th Match"),
  mk(["CEN", "Central Stags"], ["CNTBRY", "Canterbury"], "12th Match"),
  mk(["ESTORM", "Eastern Storm"], ["WAR", "Warriors"], "Super Eights"),
  mk(["YL", "Yas Lions"], ["EE", "Emirates Eagles"], "4th Match"),
  mk(["TIT", "Titans"], ["DOL", "Dolphins"], "Super Eights"),
  mk(["UT", "United Tigers"], ["UBL", "UAE Bulls"], "5th Match"),
  mk(["ARA", "Arabian Aces"], ["RDC", "Royal Desert Champions"], "6th Match"),
];
const big = [
  mk(["IND-U19", "India Under-19"], ["PAK-U19", "Pakistan Under-19"], "U-19 Asia Cup, 2026"),
  mk(["NZ", "New Zealand"], ["IND", "India"], "IND in NZ, 5 ODIs, 2026 · 3rd ODI"),
  mk(["PAK", "Pakistan"], ["SL", "Sri Lanka"], "SL in PAK, 2 Tests, 2026 · 1st Test"),
  mk(["AUS", "Australia"], ["ENG", "England"], "ENG in AUS, 3 ODIs, 2026 · 1st ODI"),
  mk(["SS-W", "Sydney Sixers Women"], ["ST-W", "Sydney Thunder Women"], "Womens Big Bash League 2026"),
];

describe("browse lists keep only the good fixtures", () => {
  it("drops every small domestic franchise fixture in today's feed", () => {
    for (const m of junk) expect(isFeaturedMatch(m)).toBe(false);
  });
  it("keeps national sides including U19 and women's internationals", () => {
    for (const m of big) expect(isFeaturedMatch(m)).toBe(true);
  });
  it("filters the real feed down to the big fixtures only", () => {
    expect(featuredMatches([...junk, ...big]).map((m) => m.id)).toEqual(big.map((m) => m.id));
  });
  it("never leaves a browse screen empty", () => {
    expect(featuredMatches(junk).length).toBe(junk.length);
  });
  it("keeps a fixture the admin promoted with its own Mega", () => {
    const m = junk[0]!;
    expect(isFeaturedMatch(m, { megas: { [megaKey(m)]: "₹50 Lakhs" } })).toBe(true);
  });
  it("keeps a fixture the user already has a team in", () => {
    const m = junk[3]!;
    expect(isFeaturedMatch(m, { joined: new Set([megaKey(m)]) })).toBe(true);
  });
  it("keeps the owner's own screenshot fixtures", () => {
    expect(isFeaturedMatch(mk(["UTT", "United Tigers"], ["ABA", "Arabian Aces"], "Abu Dhabi T10 League, 2026", { referenceCard: true }))).toBe(true);
  });
  it("leaves history rows to their own screens", () => {
    expect(isFeaturedMatch(mk(["ND", "Northern Districts"], ["OTG", "Otago"], "10th Match", { footer: "1 Team · 1 Contest" }))).toBe(true);
  });
});

describe("national side detection", () => {
  it("reads country sides through women's and U19 suffixes", () => {
    expect(nationOf("India Under-19")).toBe("IN");
    expect(nationOf("Pakistan Women")).toBe("PAK");
    expect(nationOf("New Zealand")).toBe("NZ");
  });
  it("reads franchise teams as not national", () => {
    expect(nationOf("Northern Districts")).toBeUndefined();
    expect(nationOf("Yas Lions")).toBeUndefined();
    expect(isInternational(mk(["YL", "Yas Lions"], ["EE", "Emirates Eagles"]))).toBe(false);
  });
});
