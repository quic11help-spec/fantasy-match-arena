import {
  parsePublicMatches,
  parsePublicBanners,
  publicBannerMime,
  type PublicComeFeed,
} from "./public-come-feed";

const MATCH_URL =
  "https://thrematinees.obedientsunny.com/tour/open/v1/match/list?sportType=1&recommendType=1&cursor=&limit=50";
const BANNER_URL = "https://d7ypgrwz.sportdream.net/uploads/admin_config.json";
const KEY = "public-come:presentation:v4";
const BUCKET = "come-public-banners";
const TTL = 120000;
let memory: PublicComeFeed | null = null;
let pending: Promise<PublicComeFeed> | null = null;
const empty = (): PublicComeFeed => ({ at: 0, matches: [], banners: [] });
async function json(url: string) {
  const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error("Public source unavailable");
  return response.json() as Promise<unknown>;
}
/** System-owned cache access: only fixed public source DTOs leave this module. */
async function refresh(): Promise<PublicComeFeed> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const now = Date.now();
  const { data } = await supabaseAdmin
    .from("provider_cache")
    .select("data")
    .eq("key", KEY)
    .maybeSingle();
  const saved = data?.data as PublicComeFeed | undefined;
  if (saved && Array.isArray(saved.matches) && Array.isArray(saved.banners)) memory = saved;
  if (memory && now - memory.at < TTL) return memory;
  const previous = memory ?? empty();
  // A match-feed outage must never prevent banner checks (and vice versa).
  const [matchResult, bannerResult] = await Promise.allSettled([
    json(MATCH_URL).then((raw) => parsePublicMatches(raw, now)),
    json(BANNER_URL).then(async (raw) => {
      const originals = parsePublicBanners(raw, now);
      const results = await Promise.allSettled(
        originals.map(async (b) => {
          // Hash the bytes, not the URL: publishers can replace an image at the same address.
          const response = await fetch(b.url, {
            signal: AbortSignal.timeout(8000),
            redirect: "error",
          });
          if (!response.ok) throw new Error("Banner unavailable");
          const length = Number(response.headers.get("content-length"));
          if (length > 5 * 1024 * 1024) throw new Error("Banner too large");
          const bytes = new Uint8Array(await response.arrayBuffer());
          const contentType = publicBannerMime(bytes);
          const digest = await crypto.subtle.digest("SHA-256", bytes);
          const hash = Array.from(new Uint8Array(digest))
            .slice(0, 12)
            .map((v) => v.toString(16).padStart(2, "0"))
            .join("");
          const extension = contentType.split("/")[1];
          const path = `public-come/${b.key}-${hash}.${extension}`;
          const existing = memory?.banners.find((x) => x.key === b.key && x.url.includes(hash));
          if (!existing) {
            const upload = await supabaseAdmin.storage.from(BUCKET).upload(path, bytes, {
              upsert: true,
              contentType,
            });
            if (upload.error) throw upload.error;
          }
          const signed = await supabaseAdmin.storage.from(BUCKET).createSignedUrl(path, 7 * 86400);
          if (!signed.data?.signedUrl) throw new Error("Banner unavailable");
          return { ...b, url: signed.data.signedUrl };
        }),
      );
      return results.flatMap((result, index) => {
        if (result.status === "fulfilled") return [result.value];
        const original = originals[index];
        const prior = previous.banners.find((b) => b.key === original?.key && b.until > now);
        return prior ? [{ ...prior, until: original?.until ?? prior.until }] : [];
      });
    }),
  ]);
  const next: PublicComeFeed = {
    at: now,
    matches: matchResult.status === "fulfilled" ? matchResult.value : previous.matches,
    matchesAt: matchResult.status === "fulfilled" ? now : (previous.matchesAt ?? 0),
    banners:
      bannerResult.status === "fulfilled"
        ? bannerResult.value
        : previous.banners.filter((b) => b.until > now),
    bannersAt: bannerResult.status === "fulfilled" ? now : (previous.bannersAt ?? 0),
  };
  memory = next;
  await supabaseAdmin
    .from("provider_cache")
    .upsert({ key: KEY, data: next as never, updated_at: new Date(now).toISOString() });
  return next;
}
export async function readPublicComeFeed(): Promise<PublicComeFeed> {
  if (memory && Date.now() - memory.at < TTL) return memory;
  if (!pending)
    pending = refresh()
      .catch(() => memory ?? empty())
      .finally(() => {
        pending = null;
      });
  return pending;
}
