/**
 * Home slider schedule. Photo banners that print a match date carry `until`
 * (the match start, in ms) and drop out automatically once that time passes;
 * upcoming fixtures from the live feed then fill the slider as generated banners.
 */
export type PhotoBanner = { key: string; url: string; teams?: [string, string]; until?: number };

/** IST wall-clock → epoch ms. */
export const ist = (iso: string) => Date.parse(`${iso}+05:30`);

export function activePhotoBanners<T extends PhotoBanner>(list: T[], now = Date.now()): T[] {
  return list.filter((b) => b.until === undefined || b.until > now);
}

type Fixture = { id: string; start?: number | undefined; footer?: string | undefined; a: { code: string }; b: { code: string } };
const pair = (x: string, y: string) => [x, y].sort().join("-");

/** Next upcoming fixtures not already shown by a still-active photo banner. */
export function upcomingBannerMatches<M extends Fixture>(matches: M[], photos: PhotoBanner[], now = Date.now(), max = 3): M[] {
  const covered = new Set(photos.filter((p) => p.teams).map((p) => pair(p.teams![0], p.teams![1])));
  return matches
    .filter((m) => !m.footer && (m.start ?? 0) > now && !covered.has(pair(m.a.code, m.b.code)))
    .sort((x, y) => (x.start ?? 0) - (y.start ?? 0))
    .slice(0, max);
}

/** "07 NOV, SAT 01:40 PM" in IST, same wording as the photo banners. */
export function bannerDate(ms: number) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "2-digit", month: "short", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: true })
      .formatToParts(ms)
      .map((x) => [x.type, x.value]),
  );
  return `${p["day"]} ${p["month"]}, ${p["weekday"]} ${p["hour"]}:${p["minute"]} ${p["dayPeriod"]}`.toUpperCase();
}
