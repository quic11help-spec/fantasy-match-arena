import type { Match } from "@/components/come/MatchCard";
import { flagFor } from "@/components/come/Flag";

export type PublicComeFeed = {
  at: number;
  matchesAt?: number;
  bannersAt?: number;
  matches: Match[];
  banners: { key: string; url: string; until: number }[];
};
const record = (v: unknown): Record<string, unknown> =>
  v !== null && typeof v === "object" ? (v as Record<string, unknown>) : {};
const text = (v: unknown) => (typeof v === "string" ? v.slice(0, 200) : "");
const dateKey = (ms: number) =>
  new Date(ms).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
export function publicMega(value: unknown): string {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) return "";
  const crore = value >= 10000000;
  // The source display truncates rupees to two unit decimals rather than rounding up.
  const unit = crore ? 10000000 : 100000;
  const hundredths = Math.floor(value / (unit / 100));
  return `₹${(hundredths / 100).toFixed(2)} ${crore ? "Crores" : "Lakhs"}`;
}
export function parsePublicMatches(raw: unknown, now = Date.now()): Match[] {
  const root = record(raw),
    data = record(root["data"]);
  if (root["code"] !== 0 || !Array.isArray(data["matches"]))
    throw new Error("Public match feed unavailable");
  return data["matches"].slice(0, 100).flatMap((row) => {
    const m = record(record(row)["match"]),
      a = record(m["homeSquad"]),
      b = record(m["awaySquad"]),
      tour = record(m["tour"]);
    const start = Number(m["startAt"]) * 1000;
    const id = text(m["id"]),
      an = text(a["fullName"]),
      bn = text(b["fullName"]);
    if (
      !id ||
      !an ||
      !bn ||
      m["sportType"] !== 1 ||
      m["status"] !== 1 ||
      !Number.isFinite(start) ||
      start <= now
    )
      return [];
    return [
      {
        id: `public-come-${id}`,
        format: text(tour["scoringRuleDesc"]),
        league: text(tour["shortName"]),
        a: { code: text(a["shortName"]), name: an, flag: flagFor(an) },
        b: { code: text(b["shortName"]), name: bn, flag: flagFor(bn) },
        start,
        day:
          dateKey(start) === dateKey(now)
            ? "Today"
            : dateKey(start) === dateKey(now + 86400000)
              ? "Tomorrow"
              : new Date(start).toLocaleDateString("en-GB", {
                  timeZone: "Asia/Kolkata",
                  day: "numeric",
                  month: "short",
                }),
        time: new Date(start).toLocaleTimeString("en-US", {
          timeZone: "Asia/Kolkata",
          hour: "numeric",
          minute: "2-digit",
        }),
        prize: publicMega(m["prizePoolSize"]),
        lineup: m["lineupStatus"] === 1,
        referenceCard: true,
      },
    ];
  });
}
const sideKey = (m: Match) =>
  [m["a"].name, m["b"].name]
    .map((s) => s.toLowerCase().replace(/[^a-z0-9]/g, ""))
    .sort()
    .join(":");
/** Presentation only: never replaces provider IDs, match keys, scores, wallets or contest configuration. */
export function mergePublicComeMatches(
  input: Match[],
  source: Match[],
  now = Date.now(),
  sourceOnly = false,
): Match[] {
  const remaining = [...input];
  const merged = source
    .filter((m) => (m["start"] ?? 0) > now)
    .map((m) => {
      const index = remaining.findIndex(
        (x) =>
          !x.footer &&
          x.time !== "Live" &&
          sideKey(x) === sideKey(m) &&
          dateKey(x.start ?? 0) === dateKey(m["start"] ?? 0),
      );
      if (index < 0) return m;
      const existing = remaining.splice(index, 1)[0];
      if (!existing) return m;
      return {
        ...existing,
        a: { ...existing.a, code: m.a.code, name: m.a.name },
        b: { ...existing.b, code: m.b.code, name: m.b.name },
        format: m.format,
        league: m.league,
        ...(m.start === undefined ? {} : { start: m.start }),
        day: m.day,
        time: m.time,
        prize: m["prize"],
        lineup: m.lineup || !!existing.lineup,
        referenceCard: true,
      };
    });
  return sourceOnly ? merged : [...merged, ...remaining];
}
export function parsePublicBanners(raw: unknown, now = Date.now()) {
  const config = record(raw);
  const list: unknown =
    typeof config["banner"] === "string" ? JSON.parse(config["banner"]) : config["banner"];
  if (!Array.isArray(list)) throw new Error("Public banner feed unavailable");
  return [...list]
    .sort((a, b) => Number(record(a)["sort"] ?? 0) - Number(record(b)["sort"] ?? 0))
    .slice(0, 20)
    .flatMap((v) => {
      const b = record(v),
        start = Number(b["startTime"]) * 1000,
        until = Number(b["endTime"]) * 1000;
      const url = typeof b["picture"] === "string" ? b["picture"] : "";
      let validOrigin = false;
      try {
        const parsed = new URL(url);
        validOrigin =
          parsed.origin === "https://d7ypgrwz.sportdream.net" &&
          parsed.pathname.startsWith("/uploads/") &&
          !parsed.username &&
          !parsed.password &&
          url.length <= 2048;
      } catch {
        /* Reject malformed source URLs. */
      }
      if (
        !Number.isFinite(start) ||
        !Number.isFinite(until) ||
        start > now ||
        until <= now ||
        !validOrigin
      )
        return [];
      return [{ key: `come-${String(b["bannerID"]).replace(/[^\w-]/g, "")}`, url, until }];
    });
}

/** Validate actual bytes: the source CDN serves valid PNGs as binary/octet-stream. */
export function publicBannerMime(bytes: Uint8Array): string {
  if (bytes.length > 5 * 1024 * 1024) throw new Error("Banner too large");
  if ([137, 80, 78, 71, 13, 10, 26, 10].every((v, i) => bytes[i] === v)) return "image/png";
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return "image/jpeg";
  const ascii = (start: number, end: number) => String.fromCharCode(...bytes.slice(start, end));
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  if (["GIF87a", "GIF89a"].includes(ascii(0, 6))) return "image/gif";
  throw new Error("Unsupported banner image");
}

/** "Lineups Out" everywhere: a card shows it when the source confirms both playing XIs for the same sides within 6h. */
export function hasFeedLineup(m: Pick<Match, "a" | "b" | "start" | "lineup">, feed: Match[] = []): boolean {
  const k = (x: Pick<Match, "a" | "b">) => [x.a.code, x.b.code].sort().join(":");
  return !!m.lineup || feed.some((f) => f.lineup && k(f) === k(m) && Math.abs((f.start ?? 0) - (m.start ?? 0)) < 6 * 3600_000);
}
