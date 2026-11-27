import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  upload: vi.fn(),
  signed: vi.fn(),
  saved: vi.fn(),
  upsert: vi.fn(),
}));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: mocks.saved }) }),
      upsert: mocks.upsert,
    }),
    storage: { from: () => ({ upload: mocks.upload, createSignedUrl: mocks.signed }) },
  },
}));
const source = "https://d7ypgrwz.sportdream.net/uploads/banner.png";
const now = Date.parse("2026-11-15T07:39:00Z");
const config = {
  banner: JSON.stringify([{ bannerID: 247, startTime: 1, endTime: 1843315200, picture: source }]),
};
let imageVersion = 1;
let matchesFail = false;
let bannersFail = false;

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  vi.useFakeTimers();
  vi.setSystemTime(now);
  imageVersion = 1;
  matchesFail = false;
  bannersFail = false;
  mocks.saved.mockResolvedValue({ data: null });
  mocks.upload.mockResolvedValue({ error: null });
  mocks.upsert.mockResolvedValue({ error: null });
  mocks.signed.mockImplementation(async (path: string) => ({
    data: { signedUrl: `https://app.example/${path}` },
  }));
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      if (url.includes("match/list")) {
        if (matchesFail) throw new Error("Match outage");
        return Response.json({ code: 0, data: { matches: [] } });
      }
      if (url.includes("admin_config")) {
        if (bannersFail) throw new Error("Banner outage");
        return Response.json(config);
      }
      return new Response(new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, imageVersion]), {
        headers: { "content-type": "binary/octet-stream" },
      });
    }),
  );
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("automatic public banner refresh", () => {
  it("imports new banners even while the match source is unavailable", async () => {
    matchesFail = true;
    const { readPublicComeFeed } = await import("./public-come-feed.server");
    const result = await readPublicComeFeed();
    expect(result.banners[0]?.key).toBe("come-247");
    expect(mocks.upload).toHaveBeenCalledWith(expect.any(String), expect.any(Uint8Array), {
      upsert: true,
      contentType: "image/png",
    });
  });
  it("checks after two minutes and imports changed bytes at an unchanged source URL", async () => {
    const { readPublicComeFeed } = await import("./public-come-feed.server");
    const first = await readPublicComeFeed();
    vi.setSystemTime(now + 119999);
    await readPublicComeFeed();
    expect(mocks.upload).toHaveBeenCalledTimes(1);
    imageVersion = 2;
    vi.setSystemTime(now + 120000);
    const second = await readPublicComeFeed();
    expect(mocks.upload).toHaveBeenCalledTimes(2);
    expect(second.banners[0]?.url).not.toBe(first.banners[0]?.url);
  });
  it("retains last-good banners on source outages without blocking match refresh", async () => {
    const { readPublicComeFeed } = await import("./public-come-feed.server");
    const first = await readPublicComeFeed();
    bannersFail = true;
    vi.setSystemTime(now + 120000);
    const second = await readPublicComeFeed();
    expect(second.banners).toEqual(first.banners);
    expect(second.at).toBe(now + 120000);
    expect(second.bannersAt).toBe(now);
  });
  it("marks successful empty match feeds authoritative and preserves that marker on outages", async () => {
    const { readPublicComeFeed } = await import("./public-come-feed.server");
    expect((await readPublicComeFeed()).matchesAt).toBe(now);
    matchesFail = true;
    vi.setSystemTime(now + 120000);
    const result = await readPublicComeFeed();
    expect(result.matchesAt).toBe(now);
    expect(result.matches).toEqual([]);
  });
});
