import type { Match } from "@/components/come/MatchCard";

const TZ = "Asia/Kolkata";
const key = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TZ });
/** Fixed fixture time (IST, exactly as listed in the Come app). */
function at(iso: string) {
  const d = new Date(iso);
  const k = key(d);
  const today = key(new Date()) === k;
  const tmr = key(new Date(Date.now() + 86400_000)) === k;
  return {
    start: d.getTime(),
    day: today ? "Today" : tmr ? "Tomorrow" : d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", timeZone: TZ }),
    time: d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: TZ }),
  };
}

/** India matches: the day's main Mega (admin can change any match in the Mega section). */
export const INDIA_MEGA = "₹2.41 Crores";
/** Modest, tidy Mega ladder for every other fixture: ₹40–75 Lakhs in ₹5 steps. */
const SMALL_MEGAS = [40, 45, 50, 55, 60, 65, 70, 75] as const;
/** Stable "random" Mega per match: India games the headline Mega, others a small tidy amount. */
export function megaPrize(id: string, india: boolean) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  if (india) return INDIA_MEGA;
  return `₹${SMALL_MEGAS[h % SMALL_MEGAS.length]} Lakhs`;
}
const isIndia = (m: Match) => /^IND/.test(m.a.code) || /^IND/.test(m.b.code);
/** Women's Big Bash matches always carry this fixed Mega. */
export const WBBL_MEGA = "₹40 Lakhs";
const isWbbl = (m: Match) => /big bash/i.test(m.league);
/** Only the next few matches carry a Mega; the rest show "soon". WBBL is always ₹40 Lakhs. */
const MEGA_COUNT = 3;
/** Every match in the next 36 hours gets a Mega automatically (India = main Mega); later ones show "Coming soon". */
export function withMega<T extends Match>(list: T[], now = Date.now()): T[] {
  void MEGA_COUNT;
  return list.map((m) => {
    if (m.footer) return m;
    const soon = !!m.start && m.start - now <= 36 * 3600_000;
    if (!soon) return { ...m, prize: "soon" };
    if (isWbbl(m)) return { ...m, prize: WBBL_MEGA };
    return { ...m, prize: megaPrize(m.id, isIndia(m)) };
  });
}

const NZIND: [string, "T20" | "ODI", string, string][] = [
  ["u-nzind-t4", "T20", "4th T20I", "2026-10-30T12:30:00+05:30"],
  ["u-nzind-t5", "T20", "5th T20I", "2026-11-01T12:30:00+05:30"],
  ["u-nzind-o1", "ODI", "1st ODI", "2026-11-04T07:30:00+05:30"],
  ["u-nzind-o2", "ODI", "2nd ODI", "2026-11-07T07:30:00+05:30"],
  ["u-nzind-o3", "ODI", "3rd ODI", "2026-11-10T07:30:00+05:30"],
  ["u-nzind-o4", "ODI", "4th ODI", "2026-11-13T07:30:00+05:30"],
  ["u-nzind-o5", "ODI", "5th ODI", "2026-11-15T07:30:00+05:30"],
];
const T = {
  PAK: { code: "PAK", name: "Pakistan", flag: "PAK" }, SL: { code: "SL", name: "Sri Lanka", flag: "SL" },
  AUS: { code: "AUS", name: "Australia", flag: "AUS" }, ENG: { code: "ENG", name: "England", flag: "ENG" },
};
/** Other big upcoming series (times in IST, from ESPNcricinfo / PCB schedules). */
const OTHER: [string, string, string, keyof typeof T, keyof typeof T, string][] = [
  ["u-tri-final", "ODI", "ODI Tri-Series in PAK, 2026 · Final", "PAK", "SL", "2026-10-31T13:30:00+05:30"],
  ["u-paksl-t1", "Test", "SL in PAK, 2 Tests, 2026 · 1st Test", "PAK", "SL", "2026-11-09T10:30:00+05:30"],
  ["u-auseng-o1", "ODI", "ENG in AUS, 3 ODIs, 2026 · 1st ODI", "AUS", "ENG", "2026-11-13T09:00:00+05:30"],
  ["u-auseng-o2", "ODI", "ENG in AUS, 3 ODIs, 2026 · 2nd ODI", "AUS", "ENG", "2026-11-15T09:00:00+05:30"],
  ["u-paksl-t2", "Test", "SL in PAK, 2 Tests, 2026 · 2nd Test", "PAK", "SL", "2026-11-17T10:30:00+05:30"],
  ["u-auseng-o3", "ODI", "ENG in AUS, 3 ODIs, 2026 · 3rd ODI", "AUS", "ENG", "2026-11-18T09:00:00+05:30"],
  ["u-auseng-t1", "T20", "ENG in AUS, 5 T20Is, 2026 · 1st T20I", "AUS", "ENG", "2026-11-21T13:45:00+05:30"],
  ["u-auseng-t2", "T20", "ENG in AUS, 5 T20Is, 2026 · 2nd T20I", "AUS", "ENG", "2026-11-24T13:45:00+05:30"],
  ["u-auseng-t3", "T20", "ENG in AUS, 5 T20Is, 2026 · 3rd T20I", "AUS", "ENG", "2026-11-27T13:45:00+05:30"],
  ["u-auseng-t4", "T20", "ENG in AUS, 5 T20Is, 2026 · 4th T20I", "AUS", "ENG", "2026-11-29T13:45:00+05:30"],
  ["u-auseng-t5", "T20", "ENG in AUS, 5 T20Is, 2026 · 5th T20I", "AUS", "ENG", "2026-12-02T13:45:00+05:30"],
];
const fixtures: Match[] = [
  ...NZIND.map(([id, format, n, iso]) => ({
    id, format, league: `IND in NZ, ${format === "T20" ? "5 T20Is" : "5 ODIs"}, 2026 · ${n}`,
    a: { code: "NZ", name: "New Zealand", flag: "NZ" }, b: { code: "IND", name: "India", flag: "IN" },
    ...at(iso), prize: "soon",
  }) as Match),
  ...OTHER.map(([id, format, league, a, b, iso]) => ({ id, format, league, a: T[a], b: T[b], ...at(iso), prize: "soon" }) as Match),
];

/** Upcoming fixtures in start order; matches that already began are dropped. */
export const recommended: Match[] = withMega(fixtures.filter((m) => (m.start ?? 0) > Date.now()).sort((x, y) => (x.start ?? 0) - (y.start ?? 0)));

export const startingSoon: Match[] = [...recommended.slice(1), ...recommended.slice(0, 1)];
export const popular: Match[] = recommended.slice(0, 2);

/** Sort key for a match from its "24 Oct" + "4:12 PM" labels (or start). */
function matchTime(m: Match) {
  if (m.start) return m.start;
  const t = Date.parse(`${m.day} 2026 ${m.time}`);
  return Number.isNaN(t) ? 0 : t;
}
/** Finish time when known (bounded to 12h after start so a late freeze never lifts an old match), else start. */
function finishTime(m: Match) {
  const start = matchTime(m);
  if (!m.finishedAt) return start;
  return start ? Math.min(m.finishedAt, start + 12 * 60 * 60_000) : m.finishedAt;
}
/** Most recently finished match first, then older ones. */
export const byRecent = (a: Match, b: Match) => finishTime(b) - finishTime(a);

export const completed: Match[] = ([
  { id: "c-indw-zimw-3", format: "ODI", league: "ZIM-W in IND, 3 ODIs, 2026", a: { code: "IND-W", name: "India Women", flag: "IN" }, b: { code: "ZIM-W", name: "Zimbabwe Women", flag: "ZIM" }, day: "28 Oct", time: "1:30 PM", footer: "1 Team · 1 Contest" },
  { id: "c-eng-sl-29", format: "ODI", league: "ODI Tri-Series in PAK, 2026", a: { code: "ENG", name: "England", flag: "ENG" }, b: { code: "SL", name: "Sri Lanka", flag: "SL" }, day: "29 Oct", time: "1:30 PM", footer: "1 Team · 1 Contest" },
  { id: "c-indw-zimw-3", format: "ODI", league: "ZIM-W in IND, 3 ODIs, 2026", a: { code: "IND-W", name: "India Women", flag: "IN" }, b: { code: "ZIM-W", name: "Zimbabwe Women", flag: "ZIM" }, day: "28 Oct", time: "1:30 PM", footer: "1 Team · 1 Contest" },
  { id: "c-indw-zimw-2", format: "ODI", league: "ZIM-W in IND, 3 ODIs, 2026", a: { code: "IND-W", name: "India Women", flag: "IN" }, b: { code: "ZIM-W", name: "Zimbabwe Women", flag: "ZIM" }, day: "25 Oct", time: "1:30 PM", footer: "1 Team · 1 Contest" },
  { id: "c-indw-zimw-t3", format: "T20", league: "ZIM-W in IND, 3 T20Is, 2026", a: { code: "IND-W", name: "India Women", flag: "IN" }, b: { code: "ZIM-W", name: "Zimbabwe Women", flag: "ZIM" }, day: "20 Oct", time: "7:00 PM", footer: "1 Team · 1 Contest" },
  { id: "c-pak-eng", format: "ODI", league: "ODI Tri-Series in PAK, 2026", a: { code: "PAK", name: "Pakistan", flag: "PAK" }, b: { code: "ENG", name: "England", flag: "ENG" }, day: "25 Oct", time: "1:30 PM", footer: "1 Team · 1 Contest" },
  { id: "c0a", format: "T20", league: "IND in NZ, 5 T20Is, 2026", a: { code: "NZ", name: "New Zealand", flag: "NZ" }, b: { code: "IND", name: "India", flag: "IN" }, day: "22 Oct", time: "12:30 PM", footer: "1 Team · 1 Contest" },
  { id: "c0", format: "T20", league: "IND in NZ, 5 T20Is, 2026", a: { code: "NZ", name: "New Zealand", flag: "NZ" }, b: { code: "IND", name: "India", flag: "IN" }, day: "24 Oct", time: "4:12 PM", footer: "1 Team · 1 Contest" },
  { id: "c0b", format: "T20", league: "AFG and ZIM in UAE, 3 T20Is, 2026", a: { code: "AFG", name: "Afghanistan", flag: "AFG" }, b: { code: "ZIM", name: "Zimbabwe", flag: "ZIM" }, day: "23 Oct", time: "11:30 PM", footer: "1 Team · 1 Contest" },
  { id: "c0c", format: "ODI", league: "ZIM-W in IND, 3 ODIs, 2026", a: { code: "IND-W", name: "India Women", flag: "IN" }, b: { code: "ZIM-W", name: "Zimbabwe Women", flag: "ZIM" }, day: "23 Oct", time: "7:35 PM", footer: "4 Teams · 4 Contests" },
  { id: "c0d", format: "ODI", league: "ODI Tri-Series in PAK, 2026", a: { code: "SL", name: "Sri Lanka", flag: "SL" }, b: { code: "ENG", name: "England", flag: "ENG" }, day: "22 Oct", time: "9:45 PM", footer: "1 Team · 1 Contest", won: "₹49" },
  { id: "c1", format: "ODI", league: "ODI Tri-Series in PAK, 2026", a: { code: "PAK", name: "Pakistan", flag: "PAK" }, b: { code: "SL", name: "Sri Lanka", flag: "SL" }, day: "18 Oct", time: "9:53 PM", footer: "1 Team · 1 Contest" },
  { id: "c2", format: "T20", league: "ZIM-W in IND, 3 T20Is, 2026", a: { code: "IND-W", name: "India Women", flag: "IN" }, b: { code: "ZIM-W", name: "Zimbabwe Women", flag: "ZIM" }, day: "18 Oct", time: "9:25 PM", footer: "1 Team · 0 Contest" },
  { id: "c3", format: "T20", league: "T20 Spring Challenge, 2026", a: { code: "BH-W", name: "Brisbane Heat Women", flag: "BH" }, b: { code: "AS-W", name: "Adelaide Strikers Women", flag: "AS" }, day: "18 Oct", time: "12:05 PM", footer: "1 Team · 1 Contest", won: "₹49" },
] as Match[]).sort(byRecent);

export const depositAmounts = [100, 200, 300, 500, 1000, 2000, 3000, 5000];
export const withdrawAmounts = [110, 200, 500, 1000, 2000, 3000, 50000, 100000, 200000, 500000, 1000000, 2000000];

/** Account-specific presets do not change balance checks or withdrawal approval. */
export function withdrawalAmountsForUser(userId?: string): number[] {
  if (userId !== "a5d1213e-82ed-4008-b621-88a23283ac3e") return withdrawAmounts;
  return [...withdrawAmounts, 400000].sort((a, b) => a - b);
}

/** True when a match starts within the next 2 calendar days (Today, Tomorrow, day after) or is live. */
/** Home shows only matches starting within the next 36 hours (1.5 days); the rest are under View All. */
const HOME_WINDOW_MS = 36 * 3600_000;
export function isWithin2Days(m: Match, now = new Date()) {
  if (m.footer || !m.start) return false;
  const d = m.start - now.getTime();
  return d > (m.time === "Live" ? 0 : -8 * 3600_000) && d <= HOME_WINDOW_MS; // delayed (rain) fixtures stay listed until play begins
}

/** Seconds the user has to pay on the UPI payment page. */
export const PAY_WINDOW_SEC = 5 * 60;

/**
 * Admin-only upcoming fixtures (never shown to users). Dates/times IST, each
 * cross-checked on BCCI, ESPNcricinfo and Zee News / CricSchedule.
 */
export const adminFixtures: Match[] = ([
  ["a-nzind-t3", "T20", "3rd T20I", "2026-10-27T12:30:00+05:30"],
  ["a-nzind-t4", "T20", "4th T20I", "2026-10-30T12:30:00+05:30"],
  ["a-nzind-t5", "T20", "5th T20I", "2026-11-01T12:30:00+05:30"],
  ["a-nzind-o1", "ODI", "1st ODI", "2026-11-04T07:30:00+05:30"],
  ["a-nzind-o2", "ODI", "2nd ODI", "2026-11-07T07:30:00+05:30"],
  ["a-nzind-o3", "ODI", "3rd ODI", "2026-11-10T07:30:00+05:30"],
  ["a-nzind-o4", "ODI", "4th ODI", "2026-11-13T07:30:00+05:30"],
  ["a-nzind-o5", "ODI", "5th ODI", "2026-11-15T07:30:00+05:30"],
] as const).map(([id, format, n, iso]) => ({
  id, format, league: `IND in NZ, ${format === "T20" ? "5 T20Is" : "5 ODIs"}, 2026 · ${n}`,
  a: { code: "NZ", name: "New Zealand", flag: "NZ" }, b: { code: "IND", name: "India", flag: "IN" },
  ...at(iso), prize: "soon",
}) as Match);

/** Completed list keeps only the last 3 days of matches; older dates are hidden (display only, history untouched). Day labels are recomputed from start so a finished match never reads "Today"/"Tomorrow". */
const COMPLETED_WINDOW_MS = 3 * 86400_000;
export function recentCompleted<T extends Match>(list: T[], now = Date.now()): T[] {
  return list
    .filter((m) => { const t = matchTime(m); return t > 0 && t >= now - COMPLETED_WINDOW_MS; })
    .map((m) => (m.start ? { ...m, day: new Date(m.start).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: TZ }), time: new Date(m.start).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: TZ }) } : m));
}
