import { createServerFn } from "@tanstack/react-start";
import type { Match } from "@/components/come/MatchCard";
import { flagFor } from "@/components/come/Flag";
import { withMega, recommended as sampleFixtures } from "@/lib/come-data";
import type { ContestPlayer } from "./contest-model";
import { normalizePlayerRole, playerPhoto } from "./player-presentation";
import { fetchDream11Points, fetchLiveFeed } from "./dream11-points";
import { liveSnapshot, type LiveSnapshot } from "./live-snapshot";
import { LIVE_POINTS_CACHE_MS } from "./live-refresh";
import { assertActiveAccount } from "./account-safety";

type Row = Match & { ended: boolean };
let cache: { at: number; data: Row[] } | null = null;
const TTL = 30 * 1000; // live scores refresh every 30 sec (paid plan: 10k hits/day)
const SERIES_TTL = 30 * 60 * 1000;
/** Women's Big Bash League 2026 (CricketData series id). */
const WBBL_ID = "99c71a79-bc1f-4496-be02-f6b9a2be03ba";

// Big men's international teams (user wants main matches only) + Women's Big Bash.
const MAIN = ["India", "Pakistan", "Sri Lanka", "England", "Australia", "South Africa", "New Zealand", "Bangladesh", "Afghanistan", "West Indies", "Zimbabwe", "Ireland"];
const isWbbl = (m: any) => /women'?s big bash/i.test(`${m.name ?? ""} ${m.series ?? ""}`);
function isMain(m: any) {
  const teams: string[] = m.teams ?? [];
  if (teams.length !== 2 || teams.some((t) => /^tbc$/i.test(t))) return false;
  if (isWbbl(m)) return true;
  // All senior men's fixtures (internationals + leagues like NPL, Emirates D20, CWC League) — like the Come app.
  void MAIN;
  return !/women|u19|under|\bA\b|\bxi\b/i.test(teams.join(" "));
}

const TZ = "Asia/Kolkata";
const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TZ });
const toDate = (dt: string) => new Date(dt.endsWith("Z") ? dt : dt + "Z");
function fmt(dt: string) {
  const d = toDate(dt);
  const k = dayKey(d);
  const today = dayKey(new Date()) === k;
  const tmr = dayKey(new Date(Date.now() + 86400_000)) === k;
  return {
    day: today ? "Today" : tmr ? "Tomorrow" : d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", timeZone: TZ }),
    time: d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: TZ }),
  };
}

/** "221/7 (20)" per team; Test second innings joined with "&". */
function scores(m: any, na: string, nb: string) {
  const out: { a: string[]; b: string[] } = { a: [], b: [] };
  for (const s of m.score ?? []) {
    const inn = String(s.inning ?? "").replace(/\s+inning\s+\d+$/i, "").split(",").pop()!.trim().toLowerCase();
    const side: "a" | "b" | null = inn === na.toLowerCase() ? "a" : inn === nb.toLowerCase() ? "b" : null;
    if (side) out[side].push(`${s.r}/${s.w}${s.o != null ? ` (${s.o})` : ""}`);
  }
  if (!out.a.length && !out.b.length) return undefined;
  return { a: out.a.join(" & ") || undefined, b: out.b.join(" & ") || undefined };
}

const seriesCacheById = new Map<string, { at: number; data: any[] }>();
/** Provider blocks series_info for 15 min when hit too often; remember failures briefly so we stop hammering it. */
const SERIES_FAIL_TTL = 5 * 60 * 1000;
async function seriesList(key: string, id: string): Promise<any[]> {
  const hit = seriesCacheById.get(id);
  if (hit && Date.now() - hit.at < (hit.data.length ? SERIES_TTL : SERIES_FAIL_TTL)) return hit.data;
  try {
    const r: any = await (await fetch(`https://api.cricapi.com/v1/series_info?apikey=${key}&id=${id}`)).json();
    if (r?.status !== "success") {
      seriesCacheById.set(id, { at: Date.now(), data: hit?.data ?? [] });
      return hit?.data ?? [];
    }
    const list = Array.isArray(r?.data?.matchList) ? r.data.matchList : [];
    seriesCacheById.set(id, { at: Date.now(), data: list });
    return list;
  } catch {
    return hit?.data ?? [];
  }
}
const wbblList = (key: string) => seriesList(key, WBBL_ID);

/** Series of recent main matches (last 7 days), so their next fixtures appear before the feed lists them. */
function activeSeries(current: any[]): string[] {
  const since = Date.now() - 7 * 86400_000;
  const ids = current
    .filter((m) => m.series_id && m.series_id !== WBBL_ID && isMain(m) && toDate(String(m.dateTimeGMT ?? m.date)).getTime() > since)
    .sort((x, y) => toDate(String(y.dateTimeGMT ?? y.date)).getTime() - toDate(String(x.dateTimeGMT ?? x.date)).getTime())
    .map((m) => String(m.series_id));
  return [...new Set(ids)].slice(0, 12);
}

/** Format from the feed, else from the match name (feed sometimes omits matchType). */
export function matchFormat(type: unknown, name: string) {
  const t = String(type ?? "").toUpperCase();
  if (t) return t;
  if (/\btest\b/i.test(name)) return "TEST";
  if (/\bodi\b|one[- ]day|50[- ]over/i.test(name)) return "ODI";
  if (/\bt10\b/i.test(name)) return "T10";
  if (/\bt20|twenty20/i.test(name)) return "T20";
  return "";
}
/** Feed flags matchStarted during rain/wet-outfield delays; treat as not begun while no ball has been bowled. */
export function hasBegun(m: { matchStarted?: boolean; status?: string; score?: unknown[] }) {
  if (!m.matchStarted) return false;
  const noScore = !Array.isArray(m.score) || m.score.length === 0;
  const st = String(m.status ?? "").trim();
  return !(noScore && (!st || /delay|wet outfield|rain|not started|starts at|toss/i.test(st)));
}
/** Ended per feed flag, or when the status already states a final result (feed flag sometimes lags). */
export function isEnded(m: { matchEnded?: boolean; matchStarted?: boolean; status?: string }) {
  if (m.matchEnded) return true;
  return !!m.matchStarted && /\bwon by\b|\bwon the match\b|match tied|\bno result\b|abandoned|match drawn|\bdrawn\b|won \(?super over/i.test(String(m.status ?? ""));
}

/** Cancelled/abandoned/no-result matches, and delays with no ball bowled 8h past start, leave every list. */
export function isDropped(m: { matchStarted?: boolean; status?: string; score?: unknown[]; dateTimeGMT?: string; date?: string }, now = Date.now()) {
  if (/cancel|abandon|\bno result\b|called off|postponed/i.test(String(m.status ?? ""))) return true;
  const start = toDate(String(m.dateTimeGMT ?? m.date)).getTime();
  return !hasBegun(m) && Number.isFinite(start) && start < now - 8 * 3600_000;
}

function toRow(m: any): Row {
  const [n0, n1] = m.teams as [string, string];
  const info = (n: string) => (m.teamInfo ?? []).find((t: any) => t.name === n);
  const ta = info(n0), tb = info(n1);
  const { day, time } = fmt(m.dateTimeGMT ?? m.date);
  const ended = isEnded(m);
  const liveNow = hasBegun(m) && !ended;
  return {
    id: m.id,
    format: matchFormat(m.matchType, String(m.name ?? "")),
    league: m.name,
    a: { code: ta?.shortname ?? n0.slice(0, 3).toUpperCase(), name: n0, flag: flagFor(n0), img: ta?.img },
    b: { code: tb?.shortname ?? n1.slice(0, 3).toUpperCase(), name: n1, flag: flagFor(n1), img: tb?.img },
    day,
    start: toDate(String(m.dateTimeGMT ?? m.date)).getTime(),
    time: liveNow ? "Live" : time,
    score: scores(m, n0, n1),
    status: liveNow && m.status && !/not started|starts at/i.test(m.status) ? m.status : undefined,
    ...(ended ? { footer: m.status } : { prize: "soon" }),
    ...(m.matchStarted && !ended && !liveNow ? { delayed: true, status: m.status } : {}),
    lineup: false, // set only from a confirmed Cricbuzz playing XI in load()
    ended,
  } as Row;
}

/** "Lineups Out" only when Cricbuzz shows both confirmed XIs (checked for matches starting within 90 min). */
async function markConfirmedLineups(rows: Row[]) {
  const { resolveCricbuzzId, cricbuzzPlayingXI } = await import("./cricbuzz");
  const soon = rows.filter((r: any) => !r.ended && r.time !== "Live" && r.start - Date.now() < 90 * 60_000);
  await Promise.all(soon.map(async (r: any) => {
    try {
      const cb = await resolveCricbuzzId(String(r.id), [r.a.name, r.b.name], [r.a.code, r.b.code], new Date(r.start).toISOString());
      r.lineup = !!cb && (await cricbuzzPlayingXI(cb)).length === 22;
    } catch { r.lineup = false; }
  }));
}

/** Provider daily hit limit reached: skip it until the next UTC day instead of burning calls on failures. */
let blockedUntil = 0;
const nextUtcDay = () => { const d = new Date(); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1); };

async function load(): Promise<Row[]> {
  if (cache && Date.now() - cache.at < TTL) return cache.data;
  const key = process.env["CRICKETDATA_API_KEY"];
  if (!key || Date.now() < blockedUntil) return await lastGoodList();
  // Another server instance may have fetched moments ago; reuse it to save provider hits.
  const shared = await sharedGet<{ at: number; data: Row[] }>("list:current");
  if (shared?.data?.length && Date.now() - shared.at < TTL) { cache = shared; return shared.data; }
  try {
    const page = async (o: number) => (await fetch(`https://api.cricapi.com/v1/currentMatches?apikey=${key}&offset=${o}`)).json() as Promise<any>;
    const [first, wbbl] = await Promise.all([page(0), wbblList(key)]);
    if (first.status !== "success" || !Array.isArray(first.data)) {
      if (/hits today exceeded|limit/i.test(String(first?.reason ?? ""))) blockedUntil = nextUtcDay();
      return await lastGoodList();
    }
    const total = Math.min(Number(first.info?.totalRows) || 0, 100);
    const rest = await Promise.all(Array.from({ length: Math.max(0, Math.ceil(total / 25) - 1) }, (_, i) => page((i + 1) * 25)));
    const current: any[] = [...first.data, ...rest.flatMap((r) => (Array.isArray(r?.data) ? r.data : []))];
    // currentMatches carries live scores, so it wins over the series schedule.
    const byId = new Map<string, any>();
    const upcoming = (await Promise.all(activeSeries(current).map((id) => seriesList(key, id)))).flat()
      .filter((m) => !hasBegun(m) && !m.matchEnded && toDate(String(m.dateTimeGMT ?? m.date)).getTime() > Date.now() - 8 * 3600_000);
    for (const m of [...wbbl, ...upcoming]) byId.set(m.id, m);
    for (const m of current) byId.set(m.id, m);
    const freshData: Row[] = [...byId.values()].filter(isMain).filter((m) => !isDropped(m)).map(toRow);
    // Keep the already-saved 30-day schedule when a provider response temporarily omits a series.
    const data = withUpcomingWindow(freshData, shared?.data ?? []);
    await markConfirmedLineups(data);
    cache = { at: Date.now(), data };
    await sharedPut("list:current", { at: cache.at, data }, 60_000);
    return data;
  } catch {
    return await lastGoodList();
  }
}
/** Provider unavailable (e.g. daily hit limit): live list from Cricbuzz, else the last-good list. */
let cbCache: { at: number; data: Row[] } | null = null;
async function lastGoodList(): Promise<Row[]> {
  const backup = await cricbuzzRows();
  const savedRows = cache?.data.length ? cache.data : (await sharedGet<{ at: number; data: Row[] }>("list:current"))?.data ?? [];
  if (backup.length) return withSavedSchedule(backup, savedRows);
  if (cache?.data.length) return cache.data;
  if (savedRows.length) { cache = { at: Date.now() - TTL + 15_000, data: savedRows }; return savedRows; }
  return [];
}
export const UPCOMING_SCHEDULE_DAYS = 30;

/** Retain saved fixtures inside the next 30 days when a fresh provider reply omits their series. */
export function withUpcomingWindow(fresh: Row[], saved: Row[], now = Date.now()): Row[] {
  const until = now + UPCOMING_SCHEDULE_DAYS * 86400_000;
  const key = (m: Row) => [m.a.name, m.b.name].sort().join("|");
  const extra = saved.filter((m) => {
    const start = m.start ?? 0;
    return !m.ended && m.time !== "Live" && !m.score?.a && !m.score?.b && start > now && start <= until &&
      !fresh.some((f) => f.id === m.id || (key(f) === key(m) && Math.abs((f.start ?? 0) - start) < 18 * 3600_000));
  });
  return [...fresh, ...extra];
}

/** The backup feed only lists current matches; keep the last-good schedule's not-yet-started fixtures so upcoming lists still run weeks ahead. */
export function withSavedSchedule(backup: Row[], saved: Row[]): Row[] {
  const now = Date.now();
  const key = (m: Row) => [m.a.name, m.b.name].sort().join("|");
  const extra = saved.filter(
    (m) =>
      !m.ended &&
      (m.start ?? 0) > now &&
      !backup.some((b) => b.id === m.id || (key(b) === key(m) && Math.abs((b.start ?? 0) - (m.start ?? 0)) < 18 * 3600_000)),
  );
  return [...backup, ...extra];
}
/** Same rows as the primary provider would give, built from Cricbuzz; known fixtures keep their provider id so joined contests still match. */
async function cricbuzzRows(): Promise<Row[]> {
  if (cbCache && Date.now() - cbCache.at < TTL) return cbCache.data;
  try {
    const [{ cricbuzzMatchList }, { cricbuzzIds }] = await Promise.all([import("./cricbuzz"), import("./dream11-points")]);
    const byCb = new Map(Object.entries(cricbuzzIds).map(([pid, cb]) => [cb, pid]));
    const list = await cricbuzzMatchList((cb) => byCb.get(cb) ?? `cb-${cb}`);
    const data: Row[] = list.filter(isMain).filter((m) => !isDropped(m)).map(toRow);
    if (!data.length) return cbCache?.data ?? [];
    await markConfirmedLineups(data);
    cbCache = { at: Date.now(), data };
    return data;
  } catch { return cbCache?.data ?? []; }
}

const strip = ({ ended: _e, ...m }: Row): Match => m;
const pair = (m: Match) => [m.a.name, m.b.name].sort().join("|");

/** Live + upcoming: live first, then by start time; sample fixtures fill gaps the API has not listed yet. */
export const getLiveMatches = createServerFn({ method: "GET" }).handler(async (): Promise<Match[]> => liveList());

async function liveList(): Promise<Match[]> {
  // A not-started match that already carries scores is stale feed data (old innings); keep it off the upcoming list.
  const api = (await load()).filter((m) => !m.ended && (m.time === "Live" || (!m.score?.a && !m.score?.b))).map(strip);
  if (!api.length) return [];
  const now = Date.now();
  const extra = sampleFixtures.filter(
    (f) => (f.start ?? 0) > now && !api.some((m) => pair(m) === pair(f) && Math.abs((m.start ?? 0) - (f.start ?? 0)) < 18 * 3600_000),
  );
  const list = [...api, ...extra].sort((x, y) => {
    const lx = x.time === "Live" ? 0 : 1, ly = y.time === "Live" ? 0 : 1;
    return lx - ly || (x.start ?? 0) - (y.start ?? 0);
  });
  return withMega(list);
}

/** Recently finished main matches, newest first. */
export const getCompletedMatches = createServerFn({ method: "GET" }).handler(async (): Promise<Match[]> =>
  (await load()).filter((m) => m.ended).sort((x, y) => (y.start ?? 0) - (x.start ?? 0)).map(strip),
);

export type Innings = { name: string; total: string; bat: (string | number)[][]; bowl: (string | number)[][] };
const cardCache = new Map<string, { at: number; data: Innings[] }>();
/** Full scorecard for one match (cached 2 min per match). Empty when the service has none. */
export const getScorecard = createServerFn({ method: "GET" })
  .validator((d: { id: string }) => ({ id: String(d?.id ?? "").replace(/[^\w-]/g, "").slice(0, 64) }))
  .handler(async ({ data }): Promise<Innings[]> => {
    const key = process.env["CRICKETDATA_API_KEY"];
    if (!key || !data.id) return [];
    const hit = cardCache.get(data.id);
    if (hit && Date.now() - hit.at < TTL) return hit.data;
    try {
      const r: any = await (await fetch(`https://api.cricapi.com/v1/match_scorecard?apikey=${key}&id=${data.id}`)).json();
      const sc: any[] = r?.data?.scorecard ?? [];
      const totals: any[] = r?.data?.score ?? [];
      const out: Innings[] = sc.map((s, i) => {
        const t = totals[i];
        return {
          name: String(s.inning ?? `Innings ${i + 1}`),
          total: t ? `${t.r}/${t.w} (${t.o})` : "",
          bat: (s.batting ?? []).map((b: any) => [b.batsman?.name ?? "", b.r ?? 0, b.b ?? 0, b["4s"] ?? 0, b["6s"] ?? 0, b["dismissal-text"] ?? ""]),
          bowl: (s.bowling ?? []).map((b: any) => [b.bowler?.name ?? "", b.o ?? 0, b.m ?? 0, b.r ?? 0, b.w ?? 0]),
        };
      });
      if (!out.length) return hit?.data ?? [];
      cardCache.set(data.id, { at: Date.now(), data: out });
      return out;
    } catch {
      return hit?.data ?? [];
    }
  });

export type PlayerPts = { name: string; pts: number };
export const getMatchSquad = createServerFn({ method: "GET" })
  .validator((d: { id: string; teams?: string[]; shorts?: string[]; start?: number }) => ({ id: String(d.id).replace(/[^\w-]/g, "").slice(0, 64), teams: (d.teams ?? []).slice(0, 2).map((t) => String(t).slice(0, 60)), shorts: (d.shorts ?? []).slice(0, 2).map((t) => String(t).slice(0, 12)), start: Number(d.start) || 0 }))
  .handler(async ({ data }): Promise<ContestPlayer[]> => {
    const { applyReferenceStats } = await import("./reference-stats");
    return applyReferenceStats(await squadFor(data), data.shorts, data.start);
  });
async function squadFor(data: { id: string; teams: string[]; shorts: string[]; start: number }): Promise<ContestPlayer[]> {
    if (!data.id) return [];
    const fresh = await liveSquad(data.id);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const cacheKey = `squad:${data.id}`;
    if (fresh.length) {
      await supabaseAdmin.from("provider_cache").upsert({ key: cacheKey, data: fresh as never, updated_at: new Date().toISOString() });
      return fresh;
    }
    // Provider blocked / daily limit: reuse the last good squad so team creation keeps working.
    const { data: row } = await supabaseAdmin.from("provider_cache").select("data").eq("key", cacheKey).maybeSingle();
    const cached = (row?.data as unknown as ContestPlayer[] | undefined) ?? [];
    if (cached.length || data.teams.length < 2) return cached;
    const cb = await cricbuzzSquad(data.teams, data.shorts, data.start);
    if (cb.length) await supabaseAdmin.from("provider_cache").upsert({ key: cacheKey, data: cb as never, updated_at: new Date().toISOString() });
    return cb;
}
async function liveSquad(id: string): Promise<ContestPlayer[]> {
    const key = process.env["CRICKETDATA_API_KEY"];
    if (!key) return [];
    try {
      const r = await (await fetch(`https://api.cricapi.com/v1/match_squad?apikey=${key}&id=${id}`)).json() as { data?: { teamName?: string; players?: { id?: string; name?: string; role?: string; playerImg?: string; credits?: number }[] }[] };
      if (!(r.data ?? []).some((t) => t.players?.length)) return await pastLineupSquad(key, id);
      return (r.data ?? []).flatMap((team) => (team.players ?? []).flatMap((p) => {
        if (!p.name) return [];
        const role = normalizePlayerRole(p.role);
        const image = p.playerImg?.startsWith("https://") ? playerPhoto(p.playerImg) : undefined;
        return [{ id: p.id || `${team.teamName}:${p.name}`, name: p.name, ...(role ? { role } : {}), ...(team.teamName ? { side: team.teamName } : {}), ...(Number.isFinite(p.credits) ? { credits: Number(p.credits) } : {}), ...(image ? { image } : {}) }];
      }));
    } catch { return []; }
}
export const PAST_LINEUP_CREDITS = 7;
/** Credits for a past-lineup player from last-match Dream11 points (no points → default). */
export function pastLineupCredits(points?: number) {
  if (points === undefined || !Number.isFinite(points)) return PAST_LINEUP_CREDITS;
  return points >= 100 ? 9.5 : points >= 70 ? 9 : points >= 50 ? 8.5 : points >= 35 ? 8 : points >= 20 ? 7.5 : points >= 8 ? 7 : 6.5;
}
const pastCache = new Map<string, { at: number; data: ContestPlayer[] }>();
const playerInfoCache = new Map<string, { role?: string; image?: string }>();
/**
 * Before the provider publishes a squad, show each side's players from its latest started match in the
 * same series (who batted/bowled), with roles and photos from the provider's player profile. Never guessed.
 */
export async function pastLineupSquad(key: string, id: string): Promise<ContestPlayer[]> {
  const hit = pastCache.get(id);
  if (hit && Date.now() - hit.at < 30 * 60_000) return hit.data;
  const get = async (path: string) => { try { return await (await fetch(`https://api.cricapi.com/v1/${path}&apikey=${key}`)).json() as any; } catch { return null; } };
  const info = await get(`match_info?id=${id}`);
  const teams: string[] = info?.data?.teams ?? [];
  const seriesId = info?.data?.series_id;
  if (teams.length !== 2) return [];
  const list = seriesId ? await seriesList(key, String(seriesId)) : [];
  const out: (ContestPlayer & { playedLast?: boolean; battingOrder?: number })[] = [];
  for (const team of teams) {
    const prev = list.filter((m) => m.id !== id && m.matchStarted && (m.teams ?? []).includes(team))
      .sort((a, b) => toDate(String(b.dateTimeGMT ?? b.date)).getTime() - toDate(String(a.dateTimeGMT ?? a.date)).getTime())[0];
    if (!prev) continue;
    const card = await get(`match_scorecard?id=${prev.id}`);
    const seen = new Map<string, { id: string; name: string; order: number }>();
    for (const inn of card?.data?.scorecard ?? []) {
      const own = String(inn.inning ?? "").toLowerCase().startsWith(team.toLowerCase());
      const people = own ? (inn.batting ?? []).map((b: any) => b.batsman) : (inn.bowling ?? []).map((b: any) => b.bowler);
      for (const p of people) if (p?.id && p?.name && !seen.has(p.id)) seen.set(p.id, { id: p.id, name: p.name, order: seen.size + 1 });
    }
    const [pts, profiles] = await Promise.all([
      fetchDream11Points(key, prev.id, 0).catch(() => [] as PlayerPts[]),
      Promise.all([...seen.values()].map(async (p) => {
        if (!playerInfoCache.has(p.id)) { const r = await get(`players_info?id=${p.id}`); if (r?.status === "success") playerInfoCache.set(p.id, { role: r.data?.role, image: r.data?.playerImg }); }
        return playerInfoCache.get(p.id);
      })),
    ]);
    [...seen.values()].forEach((p, i) => {
      const prof = profiles[i]; const role = normalizePlayerRole(prof?.role); const image = prof?.image?.startsWith("https://") ? playerPhoto(prof.image) : undefined;
      const past = pts.find((x) => x.name === p.name)?.pts;
      out.push({ id: p.id, name: p.name, side: team, playedLast: true, battingOrder: p.order, ...(role ? { role } : {}), ...(image ? { image } : {}), ...(past !== undefined ? { pastPoints: past } : {}) } as ContestPlayer);
    });
  }
  // Sides the provider has no past match for come from Cricbuzz's previous completed match in the series.
  const missing = teams.filter((t) => !out.some((p) => p.side === t));
  if (missing.length) {
    const { cricbuzzPastLineup } = await import("./cricbuzz");
    const start = info?.data?.dateTimeGMT ? toDate(String(info.data.dateTimeGMT)).getTime() : 0;
    const shorts = teams.map((t) => (info?.data?.teamInfo ?? []).find((x: any) => x.name === t)?.shortname ?? "");
    for (const p of await cricbuzzPastLineup(teams, shorts, start)) {
      if (!missing.includes(p.side)) continue;
      const role = p.keeper ? "WK" : normalizePlayerRole(p.role);
      out.push({ id: p.id, name: p.name, side: p.side, playedLast: true, battingOrder: p.order, ...(role ? { role } : {}), ...(p.points !== undefined ? { pastPoints: p.points } : {}) } as ContestPlayer);
    }
  }
  // The provider sets no credits before its squad is published; derive them from last-match fantasy points.
  out.forEach((p) => { if (!Number.isFinite(p.credits)) p.credits = pastLineupCredits((p as { pastPoints?: number }).pastPoints); });
  if (out.length) pastCache.set(id, { at: Date.now(), data: out });
  return out;
}
/** Both sides' last-match XI straight from Cricbuzz (used when the main provider is blocked). */
export async function cricbuzzSquad(teams: string[], shorts: string[], start: number): Promise<ContestPlayer[]> {
  try {
    const { cricbuzzPastLineup } = await import("./cricbuzz");
    return (await cricbuzzPastLineup(teams, shorts, start)).map((p) => {
      const role = p.keeper ? "WK" : normalizePlayerRole(p.role);
      return { id: p.id, name: p.name, side: p.side, playedLast: true, battingOrder: p.order, credits: pastLineupCredits(p.points), ...(role ? { role } : {}), ...(p.points !== undefined ? { pastPoints: p.points } : {}) } as ContestPlayer;
    });
  } catch { return []; }
}
/* Shared last-good provider data: server instances don't share memory, and the provider's daily hit limit can run out mid-match. */
const sharedWrites = new Map<string, number>();
async function sharedGet<T>(key: string): Promise<T | null> {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data } = await supabaseAdmin.from("provider_cache").select("data").eq("key", key).maybeSingle();
    return (data?.data as T | undefined) ?? null;
  } catch { return null; }
}
async function sharedPut(key: string, value: unknown, everyMs = 30_000) {
  if (Date.now() - (sharedWrites.get(key) ?? 0) < everyMs) return;
  sharedWrites.set(key, Date.now());
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("provider_cache").upsert({ key, data: value as never, updated_at: new Date().toISOString() });
  } catch { /* keep serving from memory */ }
}
const primed = new Set<string>();
/** Seed this instance with the shared last-good provider data for one match. */
export async function primeMatch(id: string) {
  if (primed.has(id)) return;
  primed.add(id);
  const { primeProviderCache } = await import("./dream11-points");
  const saved = await sharedGet<import("./dream11-points").ProviderCacheState>(`match:${id}`);
  if (saved) primeProviderCache(id, saved);
}
async function persistMatch(id: string) {
  const { providerCacheState } = await import("./dream11-points");
  const s = providerCacheState(id);
  if (s.card) await sharedPut(`match:${id}`, s);
}
const ptsCache = new Map<string, { at: number; data: PlayerPts[] }>();
/** Live fantasy points per player from the cricket service (cached 10 sec per match). */
export const getMatchPoints = createServerFn({ method: "GET" })
  .validator((d: { id: string }) => ({ id: String(d?.id ?? "").replace(/[^\w-]/g, "").slice(0, 64) }))
  .handler(async ({ data }): Promise<PlayerPts[]> => {
    const key = process.env["CRICKETDATA_API_KEY"];
    if (!key || !data.id) return [];
    const hit = ptsCache.get(data.id);
    if (hit && Date.now() - hit.at < LIVE_POINTS_CACHE_MS) return hit.data;
    try {
      await primeMatch(data.id);
      const out = await fetchDream11Points(key, data.id);
      await persistMatch(data.id);
      // A failed/empty reply must not wipe good points (that caused points to fall back and jump).
      if (!out.length) return hit?.data ?? [];
      ptsCache.set(data.id, { at: Date.now(), data: out });
      return out;
    } catch {
      return hit?.data ?? [];
    }
  });

/** Live batters, bowler and last six balls for the score card. Null when unavailable. */
export const getLiveSnapshot = createServerFn({ method: "GET" })
  .validator((d: { id: string }) => ({ id: String(d?.id ?? "").replace(/[^\w-]/g, "").slice(0, 64) }))
  .handler(async ({ data }): Promise<LiveSnapshot | null> => {
    const key = process.env["CRICKETDATA_API_KEY"];
    if (!key || !data.id) return null;
    try {
      await primeMatch(data.id);
      const feed = await fetchLiveFeed(key, data.id);
      return feed ? liveSnapshot(feed.card, feed.comms) : null;
    } catch { return null; }
  });

/* ---------- Auto match posters (one AI photo banner per upcoming match) ---------- */
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import posterTemplate from "@/assets/home-slide-bhw.webp.asset.json";

/** Matches whose photo poster already ships with the app. */
const BUNDLED_POSTERS = ["IND-NZ", "AS-W-MR-W", "SS-W-ST-W", "BH-W-HB-W"];

export type MatchPoster = { pair: string; start: number; url: string };
const posterPair = (m: Pick<Match, "a" | "b" | "start">) => `${[m.a.code, m.b.code].sort().join("-")}@${m.start ?? 0}`;

function posterDate(ms: number) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "2-digit", month: "short", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: true }).formatToParts(ms).map((x) => [x.type, x.value]));
  return `${p["day"]} ${p["month"]}, ${p["weekday"]} ${p["hour"]}:${p["minute"]} ${p["dayPeriod"]}`.toUpperCase();
}

/** Ready posters for upcoming matches (signed image links). */
export const listMatchPosters = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }): Promise<MatchPoster[]> => {
  const { data } = await context.supabase.from("match_posters").select("pair,start_ms,url,status").eq("status", "ready").gt("start_ms", Date.now());
  const rows = (data ?? []).filter((r) => r.url);
  if (!rows.length) return [];
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: signed } = await supabaseAdmin.storage.from("posters").createSignedUrls(rows.map((r) => r.url!), 7 * 86400);
  return rows.map((r, i) => ({ pair: r.pair, start: Number(r.start_ms), url: signed?.[i]?.signedUrl ?? "" })).filter((r) => r.url);
});

/** Makes the poster for the next upcoming match that has none yet (at most one per call). */
export const ensureMatchPoster = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }): Promise<{ made: string | null }> => {
  await assertActiveAccount(context);
  const now = Date.now();
  const upcoming = (await liveList()).filter((m) => !m.footer && m.time !== "Live" && (m.start ?? 0) > now + 30 * 60_000)
    .filter((u) => !BUNDLED_POSTERS.includes(posterPair(u).split("@")[0]!))
    .sort((x, y) => (x.start ?? 0) - (y.start ?? 0)).slice(0, 3);
  if (!upcoming.length) return { made: null };
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: have } = await supabaseAdmin.from("match_posters").select("pair,status,created_at").in("pair", upcoming.map(posterPair));
  const fresh = (r: { status: string; created_at: string }) => r.status !== "failed" && r.status !== "pending" || Date.now() - Date.parse(r.created_at) < 6 * 3600_000;
  const m = upcoming.find((u) => !(have ?? []).some((h) => h.pair === posterPair(u) && fresh(h)));
  if (!m) return { made: null };
  const key = posterPair(m);
  // Claim first so parallel visitors never pay for the same poster twice.
  await supabaseAdmin.from("match_posters").upsert({ pair: key, start_ms: m.start!, status: "pending", url: null, created_at: new Date().toISOString() });
  try {
    const tpl = await fetch(`https://comeapp.space${posterTemplate.url}`);
    if (!tpl.ok) throw new Error("template unavailable");
    const { editImage } = await import("@lovable.dev/ai-gateway");
    const prize = m.prize && m.prize !== "soon" ? m.prize.replace(/^₹\s*/, "₹").toUpperCase() : "MEGA CONTEST";
    const women = /-W$/.test(m.a.code) || /women/i.test(m.a.name);
    const res = await editImage({
      model: "openai/gpt-image-2.5-sunburst",
      image: new Blob([await tpl.arrayBuffer()], { type: "image/webp" }),
      size: "1920x640",
      quality: "high",
      output_format: "webp",
      // Team artwork is rendered separately from saved source bytes; never ask AI to redraw it.
      prompt: `Use this fantasy cricket banner as a layout reference (same fonts, yellow prize text, very dark navy background, team code labels at far left and far right, one smiling ${women ? "female" : "male"} cricketer photo on each side in a plain team-coloured kit, small page dots bottom right). Remove every crest, logo, shield and branded mark from the reference, clothing and output. Do not draw, copy or recreate any team logo or badge: leave clean space beside the team labels for separately rendered original artwork. Left team: ${m.a.name} (code "${m.a.code}"). Right team: ${m.b.name} (code "${m.b.code}"). Background gradient in the two teams' colours. Centre text exactly: "${prize}" / "TOP PRIZE" / "JOIN NOW & WIN" / "${posterDate(m.start!)}". IMPORTANT: lay the banner out full-bleed edge to edge (no rounded card, no outer margin) and keep ALL content - both team codes, both players from head to chest, and every text line - inside the exact vertical centre band of the canvas (from 23% to 77% of the height); fill the area above and below that band with the same plain background colour, because the image is later centre-cropped to a short 1920x349 strip. Sharp, crisp, HD.`,
    });
    const b64 = res.data?.[0]?.b64_json;
    if (!b64) throw new Error("no image");
    const path = `${key}-${m.start}.webp`;
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const up = await supabaseAdmin.storage.from("posters").upload(path, bytes, { contentType: "image/webp", upsert: true });
    if (up.error) throw up.error;
    await supabaseAdmin.from("match_posters").update({ status: "ready", url: path }).eq("pair", key);
    return { made: key };
  } catch (e) {
    console.error("poster failed", key, e);
    await supabaseAdmin.from("match_posters").update({ status: "failed" }).eq("pair", key);
    return { made: null };
  }
});

/** Every upcoming match gets its own YES/NO questions automatically (locked at match start); idempotent via the unique (question, lock_at) index. */
export const ensurePredictionMarkets = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }): Promise<{ added: number }> => {
  await assertActiveAccount(context);
  const { predictionTemplates } = await import("./prediction-templates");
  const now = Date.now();
  const list = (await liveList()).filter((m) => m.time !== "Live" && (m.start ?? 0) > now + 60_000).slice(0, 20);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  // Original-site cards (YES/NO + Match Winner) captured by scripts/sync_reference_predictions.py; existing rows/odds are never overwritten.
  const ref = (await import("@/data/reference-predictions.json")).default as Array<Record<string, unknown> & { lock_at: number }>;
  const refRows = ref.filter((r) => r.lock_at * 1000 > now).map((r) => ({ ...r, lock_at: new Date(r.lock_at * 1000).toISOString(), status: "open" }));
  if (refRows.length) await supabaseAdmin.from("prediction_markets").upsert(refRows as never, { onConflict: "question,lock_at", ignoreDuplicates: true });
  // Matches that already carry the original site's questions keep only those; generated ones fill the rest.
  const { data: existing } = await supabaseAdmin.from("prediction_markets").select("question").gt("lock_at", new Date(now).toISOString());
  const covered = (a: string, b: string) => (existing ?? []).some((e) => e.question.startsWith(`${a} vs ${b} `) || e.question.startsWith(`${b} vs ${a} `));
  const rows = list.filter((m) => !covered(m.a.code, m.b.code)).flatMap((m) => predictionTemplates(m.a.code, m.b.code, m.format, new Date(m.start!).toISOString()));
  if (!rows.length) return { added: 0 };
  const { data, error } = await supabaseAdmin.from("prediction_markets").upsert(rows, { onConflict: "question,lock_at", ignoreDuplicates: true }).select("id");
  if (error) throw new Error(error.message);
  return { added: data?.length ?? 0 };
});
