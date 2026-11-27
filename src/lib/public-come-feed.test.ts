import { describe, expect, it } from "vitest";
import {
  mergePublicComeMatches,
  parsePublicMatches,
  parsePublicBanners,
  publicMega,
  publicBannerMime,
} from "./public-come-feed";
const now = Date.parse("2026-11-15T07:11:00Z");
const raw = {
  code: 0,
  data: {
    matches: [
      {
        match: {
          id: "880688165063774508",
          sportType: 1,
          status: 1,
          startAt: "1794741300",
          prizePoolSize: 1023000,
          tour: { shortName: "Nepal Premier League, 2026", scoringRuleDesc: "T20" },
          homeSquad: {
            shortName: "PKA",
            fullName: "Pokhara Avengers",
            logoUrl: "https://untrusted/logo.png",
          },
          awaySquad: { shortName: "KMG", fullName: "Kathmandu Gorkhas" },
        },
      },
    ],
  },
};
describe("public Come presentation sync", () => {
  it("shows announced lineup only when the source confirms status one", () => {
    const feed = structuredClone(raw);
    const row = feed.data.matches[0];
    if (!row) throw new Error("Missing fixture");
    Object.assign(row.match, { lineupStatus: 1 });
    expect(parsePublicMatches(feed, now)[0]?.lineup).toBe(true);
    Object.assign(row.match, { lineupStatus: 0 });
    expect(parsePublicMatches(feed, now)[0]?.lineup).toBe(false);
  });
  it("source-only browse excludes extra fixtures while retaining source order and provider identity", () => {
    const source = parsePublicMatches(raw, now);
    const match = source[0];
    if (!match) throw new Error("Missing fixture");
    const existing = { ...match, id: "provider-id", matchKey: "saved-key" };
    const extra = { ...match, id: "old-extra", a: { ...match.a, name: "Unlisted team" } };
    expect(mergePublicComeMatches([extra, existing], source, now, true).map((m) => m.id)).toEqual([
      "provider-id",
    ]);
    expect(mergePublicComeMatches([extra, existing], [], now, true)).toEqual([]);
    expect(mergePublicComeMatches([extra], [], now).map((m) => m.id)).toEqual(["old-extra"]);
  });
  it("accepts real PNG bytes even when the CDN labels them octet-stream, never executable content", () => {
    expect(publicBannerMime(new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0]))).toBe(
      "image/png",
    );
    expect(() => publicBannerMime(new TextEncoder().encode("<html>fake image</html>"))).toThrow();
    expect(() => publicBannerMime(new Uint8Array(5 * 1024 * 1024 + 1))).toThrow("Banner too large");
  });
  it("automatically accepts new active banners, orders them and removes expired or future ones", () => {
    const banner = (bannerID: number, sort: number, startTime = 1, endTime = 1843315200) => ({
      bannerID,
      sort,
      startTime,
      endTime,
      picture: `https://d7ypgrwz.sportdream.net/uploads/${bannerID}.png`,
    });
    const config = {
      banner: JSON.stringify([
        banner(2, 2),
        banner(1, 1),
        banner(3, 3, 1, 2),
        banner(4, 4, 1843315200),
      ]),
    };
    expect(parsePublicBanners(config, now).map((b) => b.key)).toEqual(["come-1", "come-2"]);
    expect(parsePublicBanners({ banner: "[]" }, now)).toEqual([]);
    expect(() => parsePublicBanners({}, now)).toThrow();
  });
  it("reads verified public Mega amounts without winnings", () => {
    expect(publicMega(1023000)).toBe("₹10.23 Lakhs");
    expect(publicMega(13100000)).toBe("₹1.31 Crores");
    expect(publicMega(NaN)).toBe("");
    const matches = parsePublicMatches(raw, now);
    expect(matches).toHaveLength(1);
    expect(matches[0]?.a.img).toBeUndefined();
    expect(matches[0]?.won).toBeUndefined();
  });
  it("matches authenticated source Mega amounts without rounding them upward", () => {
    expect(publicMega(2066900)).toBe("₹20.66 Lakhs");
    expect(publicMega(7149800)).toBe("₹71.49 Lakhs");
    expect(publicMega(428900)).toBe("₹4.28 Lakhs");
  });
  it("preserves provider identity, saved keys and permanent art while updating Mega", () => {
    const source = parsePublicMatches(raw, now);
    const m = source[0];
    if (!m) throw new Error("Missing fixture");
    const existing = {
      ...m,
      id: "provider-id",
      providerId: "actual-provider",
      matchKey: "saved-custom-key",
      prize: "₹3.48 Lakhs",
      a: { ...m.a, code: "PKR", img: "/permanent.png" },
    };
    const result = mergePublicComeMatches([existing], source, now);
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      id: "provider-id",
      providerId: "actual-provider",
      matchKey: "saved-custom-key",
      prize: "₹10.23 Lakhs",
      a: { code: "PKA", img: "/permanent.png" },
    });
  });
  it("drops expired matches and banners and rejects unknown image origins", () => {
    expect(parsePublicMatches(raw, 1794741300001)).toEqual([]);
    expect(
      parsePublicBanners(
        {
          banner: JSON.stringify([
            {
              bannerID: 1,
              startTime: 1,
              endTime: 2,
              picture: "https://d7ypgrwz.sportdream.net/uploads/a.png",
            },
          ]),
        },
        now,
      ),
    ).toEqual([]);
    expect(
      parsePublicBanners(
        {
          banner: JSON.stringify([
            {
              bannerID: 2,
              startTime: 1,
              endTime: 1843315200,
              picture: "https://unknown.test/a.png",
            },
          ]),
        },
        now,
      ),
    ).toEqual([]);
  });
  it("never turns a completed fixture into an upcoming match", () => {
    const source = parsePublicMatches(raw, now);
    const m = source[0];
    if (!m) throw new Error("Missing fixture");
    const completed = { ...m, id: "saved-completed", footer: "Completed", won: "₹49" };
    expect(
      mergePublicComeMatches([completed], source, now).find((x) => x.id === completed.id),
    ).toEqual(completed);
  });
});

import { hasFeedLineup } from "./public-come-feed";
describe("hasFeedLineup", () => {
  const t = (code: string) => ({ code, name: code, flag: "" });
  const card = { a: t("UAB"), b: t("UTT"), start: 1_000_000 } as never;
  it("shows Lineups Out when the source confirms the same sides", () => {
    expect(hasFeedLineup(card, [{ a: t("UTT"), b: t("UAB"), start: 1_000_000, lineup: true } as never])).toBe(true);
  });
  it("hides it when the source has no lineup", () => {
    expect(hasFeedLineup(card, [{ a: t("UTT"), b: t("UAB"), start: 1_000_000, lineup: false } as never])).toBe(false);
  });
});
