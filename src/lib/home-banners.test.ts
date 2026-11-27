import { describe, expect, it } from "vitest";
import { activePhotoBanners, upcomingBannerMatches, ist, bannerDate } from "./home-banners";

const photos = [
  { key: "bhw", url: "x", teams: ["BH-W", "HB-W"] as [string, string], until: ist("2026-11-07T13:40:00") },
  { key: "afg", url: "y", teams: ["AFG", "ZIM"] as [string, string], until: ist("2026-11-01T20:00:00") },
  { key: "promo", url: "z" },
];
const fx = (id: string, a: string, b: string, start: number, footer?: string) => ({ id, a: { code: a }, b: { code: b }, start, footer });

describe("home banners", () => {
  it("hides a dated banner once its match has started", () => {
    const keys = activePhotoBanners(photos, ist("2026-11-05T10:00:00")).map((b) => b.key);
    expect(keys).toEqual(["bhw", "promo"]);
    expect(activePhotoBanners(photos, ist("2026-11-07T13:41:00")).map((b) => b.key)).toEqual(["promo"]);
  });
  it("fills with the next upcoming matches, skipping finished and already-bannered ones", () => {
    const now = ist("2026-11-07T10:00:00");
    const list = [fx("1", "HB-W", "BH-W", now + 3e6), fx("2", "MR-W", "AS-W", now + 9e6), fx("3", "IND", "NZ", now - 1e6), fx("4", "SA", "ENG", now + 5e6, "Completed")];
    expect(upcomingBannerMatches(list, activePhotoBanners(photos, now), now).map((m) => m.id)).toEqual(["2"]);
  });
  it("prints the real IST date like the photo banners", () => {
    expect(bannerDate(ist("2026-11-07T13:40:00"))).toBe("07 NOV, SAT 01:40 PM");
  });
});

import { sportsGroups } from "./sports-list";
describe("sports list", () => {
  it("never lists finished matches", () => {
    const now = ist("2026-11-07T10:00:00");
    const g = sportsGroups([{ id: "a", league: "L", start: now - 9e6, footer: "Completed", time: "" }, { id: "b", league: "L", start: now + 1e6, time: "" }], now);
    expect(g.flatMap(([, l]) => l.map((m) => m.id))).toEqual(["b"]);
  });
});
