/**
 * Second, near-real-time scorecard source (Cricbuzz public JSON feeds).
 * Used for Dream11 events the primary provider omits — dot balls and
 * direct-hit run outs — and for faster live updates. Every helper returns
 * null/[] on failure so callers fall back to the primary provider.
 */
const CB = "https://www.cricbuzz.com";
const UA = { "User-Agent": "Mozilla/5.0 (compatible; ComeSports/1.0)", Accept: "application/json,text/html" };

export type CbBat = { batId: number; batName: string; runs: number; balls: number; fours: number; sixes: number; wicketCode?: string; outDesc?: string; bowlerId?: number; fielderId1?: number; fielderId2?: number; fielderId3?: number };
export type CbBowl = { bowlerId: number; bowlName: string; bowlShortName?: string; overs: number; maidens: number; runs: number; wickets: number; economy: number };
export type CbInnings = { inningsId: number; batTeamDetails?: { batsmenData?: Record<string, CbBat> }; bowlTeamDetails?: { bowlersData?: Record<string, CbBowl> } };
export type CbScorecard = { scoreCard?: CbInnings[] };
type Sep = { o_summary?: string; bowlIds?: number[] };
export type CbBall = { ballNbr?: number; legalRuns?: number; totalRuns?: number; commText?: string; event?: string; bowlerStriker?: { bowlId?: number }; overSeparator?: Sep | null; commentaryFormats?: { bold?: { formatValue?: string[] } } };
export type CbCommentary = { commentary?: { inningsId?: number; commentaryList?: CbBall[] }[] };

const getJson = async <T,>(path: string): Promise<T | null> => {
  try {
    const r = await fetch(`${CB}${path}`, { headers: UA, signal: AbortSignal.timeout(10000) });
    if (!r.ok || !(r.headers.get("content-type") ?? "").includes("json")) return null;
    return (await r.json()) as T;
  } catch { return null; }
};

/** Over summary token is a dot for the bowler: no runs charged on a legal ball (wickets, byes, leg byes). */
export const isDotToken = (t: string) => t === "0" || t === "W" || /^[LB]\d*$/.test(t);

/** Dot balls per bowler (Cricbuzz id) from completed-over summaries plus the in-progress over. */
export function dotBalls(comms: CbCommentary[]): Map<number, number> {
  const dots = new Map<number, number>();
  const add = (id: number | undefined, n = 1) => { if (id) dots.set(id, (dots.get(id) ?? 0) + n); };
  for (const c of comms) {
    for (const inn of c.commentary ?? []) {
      const list = inn.commentaryList ?? [];
      let lastSep = 0;
      for (const b of list) {
        const sep = b.overSeparator;
        if (!sep?.o_summary) continue;
        lastSep = Math.max(lastSep, b.ballNbr ?? 0);
        add(sep.bowlIds?.[0], sep.o_summary.split(/\s+/).filter(isDotToken).length);
      }
      // Balls of the current over are not summarised yet.
      for (const b of list) {
        if (!b.ballNbr || b.ballNbr <= lastSep || b.overSeparator) continue;
        const bold = (b.commentaryFormats?.bold?.formatValue ?? []).join(" ");
        const text = `${b.commText ?? ""} ${bold}`.toLowerCase();
        if (/\bwides?\b|no.?ball/.test(text.slice(0, 120)) && !/\bno run\b/.test(text.slice(0, 60))) continue;
        if ((b.legalRuns ?? 0) === 0 && /,\s*(no run|out|leg byes?|byes?)\b/.test(text) ) add(b.bowlerStriker?.bowlId);
      }
    }
  }
  return dots;
}

const parseRsc = (html: string) => {
  let out = "";
  for (const m of html.matchAll(/self\.__next_f\.push\(\[1,"((?:[^"\\]|\\.)*)"\]\)/g)) {
    try { out += JSON.parse(`"${m[1]}"`); } catch { /* skip */ }
  }
  return out;
};

export type CbMatchInfo = { matchId: number; startDate: number; teams: string[] };
function matchInfos(html: string): CbMatchInfo[] {
  const t = parseRsc(html);
  const seen = new Map<number, CbMatchInfo>();
  for (const m of t.matchAll(/"matchInfo":\{"matchId":(\d+)[\s\S]{0,600}?"startDate":"?(\d+)"?[\s\S]{0,600}?"team1":\{[^}]*?"teamName":"([^"]+)","teamSName":"([^"]+)"[^}]*\},"team2":\{[^}]*?"teamName":"([^"]+)","teamSName":"([^"]+)"/g)) {
    const id = Number(m[1]);
    if (!seen.has(id)) seen.set(id, { matchId: id, startDate: Number(m[2]), teams: [m[3]!, m[4]!, m[5]!, m[6]!] });
  }
  return [...seen.values()];
}

const norm = (s: string) => s.toLowerCase().replace(/women/g, "w").replace(/[^a-z]/g, "");
/** Pick the Cricbuzz match for a provider fixture: both teams match and start within 36h. */
export function pickMatch(list: CbMatchInfo[], teams: string[], shorts: string[], startMs: number): number | null {
  const want = [0, 1].map((i) => [norm(teams[i] ?? ""), norm(shorts[i] ?? "")].filter(Boolean));
  const hit = (info: CbMatchInfo, w: string[]) => [info.teams[0], info.teams[1], info.teams[2], info.teams[3]].some((x) => w.includes(norm(x ?? "")));
  const side = (info: CbMatchInfo, w: string[], i: number) => w.includes(norm(info.teams[i * 2] ?? "")) || w.includes(norm(info.teams[i * 2 + 1] ?? ""));
  const ok = list.filter((m) => want.every((w) => w.length && hit(m, w)) && (side(m, want[0]!, 0) || side(m, want[0]!, 1)) && (!startMs || Math.abs(m.startDate - startMs) < 36 * 3600_000));
  ok.sort((a, b) => Math.abs(a.startDate - startMs) - Math.abs(b.startDate - startMs));
  return ok[0]?.matchId ?? null;
}

const pageCache = new Map<string, { at: number; list: CbMatchInfo[] }>();
async function listPage(path: string) {
  const c = pageCache.get(path);
  if (c && Date.now() - c.at < 5 * 60_000) return c.list;
  try {
    const r = await fetch(`${CB}${path}`, { headers: UA, signal: AbortSignal.timeout(12000) });
    const list = r.ok ? matchInfos(await r.text()) : [];
    if (list.length) pageCache.set(path, { at: Date.now(), list });
    return list;
  } catch { return c?.list ?? []; }
}

const idCache = new Map<string, number | null>();
const missAt = new Map<string, number>();
export async function resolveCricbuzzId(providerId: string, teams: string[], shorts: string[], startIso?: string): Promise<number | null> {
  if (idCache.has(providerId)) return idCache.get(providerId) ?? null;
  if (Date.now() - (missAt.get(providerId) ?? 0) < 5 * 60_000) return null;
  const start = startIso ? Date.parse(startIso.endsWith("Z") ? startIso : `${startIso}Z`) : 0;
  for (const path of ["/cricket-match/live-scores", "/cricket-match/live-scores/recent-matches"]) {
    const id = pickMatch(await listPage(path), teams, shorts, start);
    if (id) { idCache.set(providerId, id); return id; }
  }
  missAt.set(providerId, Date.now());
  return null;
}

const feedCache = new Map<number, { at: number; card: CbScorecard; comms: CbCommentary[] }>();
/** Scorecard plus full per-innings commentary, cached briefly. */
export async function cricbuzzFeed(id: number, ttlMs = 4_000) {
  const c = feedCache.get(id);
  if (c && Date.now() - c.at < ttlMs) return c;
  const card = await getJson<CbScorecard>(`/api/mcenter/scorecard/${id}`);
  const innings = (card?.scoreCard ?? []).map((s) => s.inningsId).filter(Boolean);
  if (!card || !innings.length) return c ?? null;
  const comms = (await Promise.all(innings.map((i) => getJson<CbCommentary>(`/api/mcenter/${id}/full-commentary/${i}`)))).filter(Boolean) as CbCommentary[];
  if (comms.length !== innings.length) return c ?? null; // keep last good rather than drop dots
  const next = { at: Date.now(), card, comms };
  feedCache.set(id, next);
  return next;
}

const xiCache = new Map<number, { at: number; names: string[] }>();
/** Confirmed playing XIs (non-substitutes) for both sides from the match page payload; [] until both XIs are announced. */
export async function cricbuzzPlayingXI(id: number, ttlMs = 10 * 60_000): Promise<string[]> {
  const c = xiCache.get(id);
  if (c && Date.now() - c.at < ttlMs) return c.names;
  try {
    const r = await fetch(`${CB}/live-cricket-scores/${id}/match`, { headers: UA, signal: AbortSignal.timeout(12000) });
    if (!r.ok) return c?.names ?? [];
    const html = (await r.text()).replace(/\\"/g, '"');
    const byId = new Map<string, { name: string; team: string; sub: boolean }>();
    for (const m of html.matchAll(/\{"id":(\d+),"name":"[^"]+","fullName":"([^"]+)"[^{}]*?"substitute":(true|false)[^{}]*?"teamName":"([^"]+)"/g)) byId.set(m[1]!, { name: m[2]!, team: m[4]!, sub: m[3] === "true" });
    const playing = [...byId.values()].filter((p) => !p.sub);
    const teams = new Map<string, number>();
    playing.forEach((p) => teams.set(p.team, (teams.get(p.team) ?? 0) + 1));
    const names = teams.size === 2 && [...teams.values()].every((n) => n === 11) ? playing.map((p) => p.name) : [];
    if (names.length) xiCache.set(id, { at: Date.now(), names });
    return names.length ? names : c?.names ?? [];
  } catch { return c?.names ?? []; }
}

export type CbPastPlayer = { id: string; name: string; side: string; role?: string; keeper: boolean; order: number; points?: number };
const pastCbCache = new Map<string, { at: number; list: CbPastPlayer[] }>();
const roleCache = new Map<number, string | undefined>();
async function pageText(path: string) {
  try { const r = await fetch(`${CB}${path}`, { headers: UA, signal: AbortSignal.timeout(12000) }); return r.ok ? parseRsc(await r.text()) : ""; } catch { return ""; }
}
async function profileRole(id: number) {
  if (roleCache.has(id)) return roleCache.get(id);
  try {
    const r = await fetch(`${CB}/profiles/${id}/x`, { headers: UA, signal: AbortSignal.timeout(10000) });
    const role = r.ok ? /"role":"([^"]{1,40})"/.exec((await r.text()).replace(/\\"/g, '"'))?.[1] : undefined;
    roleCache.set(id, role); return role;
  } catch { return undefined; }
}
/**
 * Each side's playing XI from its latest completed match in the same Cricbuzz series, with the role
 * from the player's Cricbuzz profile. Used only while the primary provider has no squad.
 */
export async function cricbuzzPastLineup(teams: string[], shorts: string[], startMs: number): Promise<CbPastPlayer[]> {
  const key = teams.join("|") + startMs;
  const hit = pastCbCache.get(key);
  if (hit && Date.now() - hit.at < 30 * 60_000) return hit.list;
  const up = await pageText("/cricket-match/live-scores/upcoming-matches");
  const id = pickMatch(matchInfos(up ? `self.__next_f.push([1,${JSON.stringify(up)}])` : ""), teams, shorts, startMs);
  if (!id) return [];
  const seriesId = new RegExp(`"matchId":${id},"seriesId":(\\d+)`).exec(up)?.[1];
  if (!seriesId) return [];
  const series = await pageText(`/cricket-series/${seriesId}/x/matches`);
  const done = new Map<number, { start: number; t1: string; t2: string }>();
  for (const m of series.matchAll(new RegExp(`"matchId":(\\d+),"seriesId":${seriesId},[^{]*?"startDate":"?(\\d+)"?[^{]*?"state":"Complete"[\\s\\S]{0,200}?"teamName":"([^"]+)"[\\s\\S]{0,200}?"teamName":"([^"]+)"`, "g")))
    done.set(Number(m[1]), { start: Number(m[2]), t1: m[3]!, t2: m[4]! });
  const n = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");
  const out: CbPastPlayer[] = [];
  for (const team of teams.slice(0, 2)) {
    const prev = [...done.entries()].filter(([, v]) => v.start < startMs && [v.t1, v.t2].some((t) => n(t) === n(team))).sort((a, b) => b[1].start - a[1].start)[0];
    if (!prev) continue;
    const feed = await cricbuzzFeed(prev[0], 30 * 60_000);
    const inns = feed?.card.scoreCard ?? [];
    const named = inns as (CbInnings & { batTeamDetails?: { batTeamName?: string; batsmenData?: Record<string, CbBat & { isKeeper?: boolean }> } })[];
    const own = named.find((s) => n(s.batTeamDetails?.batTeamName ?? "") === n(team));
    const opp = named.find((s) => s !== own);
    // Batters in order, then bowlers of this side who did not bat (from the opponent's innings).
    const people = new Map<number, { name: string; keeper: boolean }>();
    for (const b of Object.values(own?.batTeamDetails?.batsmenData ?? {})) if (b.batId) people.set(b.batId, { name: b.batName, keeper: !!b.isKeeper });
    for (const w of Object.values(opp?.bowlTeamDetails?.bowlersData ?? {})) if (w.bowlerId && !people.has(w.bowlerId)) people.set(w.bowlerId, { name: w.bowlName, keeper: false });
    const scored = feed ? await cricbuzzPointsLazy(feed.card, feed.comms) : new Map<number, number>();
    const list = [...people.entries()].slice(0, 11);
    const roles = await Promise.all(list.map(([id]) => profileRole(id)));
    list.forEach(([id, p], i) => out.push({ id: `cb-${id}`, name: p.name, side: team, ...(roles[i] ? { role: roles[i] } : {}), keeper: p.keeper, order: i + 1, ...(scored.has(id) ? { points: scored.get(id)! } : {}) }));
  }
  if (out.length) pastCbCache.set(key, { at: Date.now(), list: out });
  return out;
}

/** Dream11 points per Cricbuzz player id for a completed match (dot balls included). */
async function cricbuzzPointsLazy(card: CbScorecard, comms: CbCommentary[]) {
  const { cricbuzzPoints } = await import("./dream11-points");
  const ids = new Map<string, number>();
  for (const inn of card.scoreCard ?? []) {
    for (const b of Object.values(inn.batTeamDetails?.batsmenData ?? {})) if (b.batId) ids.set(b.batName, b.batId);
    for (const w of Object.values(inn.bowlTeamDetails?.bowlersData ?? {})) if (w.bowlerId && !ids.has(w.bowlName)) ids.set(w.bowlName, w.bowlerId);
  }
  const out = new Map<number, number>();
  for (const s of cricbuzzPoints(card, comms, new Map())) { const id = ids.get(s.name); if (id) out.set(id, s.pts); }
  return out;
}

/** Balanced JSON object starting at `from` (the "{"), or null. */
function objectAt(t: string, from: number): string | null {
  let depth = 0, inStr = false;
  for (let i = from; i < t.length; i++) {
    const c = t[i];
    if (inStr) { if (c === "\\") i++; else if (c === '"') inStr = false; continue; }
    if (c === '"') inStr = true;
    else if (c === "{") depth++;
    else if (c === "}" && --depth === 0) return t.slice(from, i + 1);
  }
  return null;
}

type CbTeam = { teamName?: string; teamSName?: string };
type CbInn = { runs?: number; wickets?: number; overs?: number };
type CbListMatch = {
  matchInfo?: { matchId?: number; seriesName?: string; matchDesc?: string; matchFormat?: string; startDate?: number | string; state?: string; status?: string; team1?: CbTeam; team2?: CbTeam };
  matchScore?: { team1Score?: Record<string, CbInn>; team2Score?: Record<string, CbInn> };
};

/** Cricbuzz list entry in the primary provider's currentMatches shape (used only when that provider is unavailable). */
function cbToProviderMatch(m: CbListMatch, idFor: (cbId: number) => string) {
  const i = m.matchInfo;
  const n1 = i?.team1?.teamName, n2 = i?.team2?.teamName;
  if (!i?.matchId || !n1 || !n2) return null;
  const state = String(i.state ?? "");
  const status = String(i.status ?? "");
  const score: { inning: string; r: number; w: number; o: number }[] = [];
  for (const [name, side] of [[n1, m.matchScore?.team1Score], [n2, m.matchScore?.team2Score]] as const) {
    for (const inn of Object.values(side ?? {})) {
      if (inn && Number.isFinite(inn.runs)) score.push({ inning: `${name} Inning 1`, r: inn.runs!, w: inn.wickets ?? 0, o: inn.overs ?? 0 });
    }
  }
  const upcoming = /^(preview|upcoming|toss)$/i.test(state);
  const ended = /^complete$/i.test(state) || /won by|match tied|no result|abandon|drawn/i.test(status);
  const fmt = /\bt10\b/i.test(String(i.seriesName ?? "")) ? "T10" : String(i.matchFormat ?? "");
  return {
    id: idFor(i.matchId),
    name: `${n1} vs ${n2}, ${i.matchDesc ?? ""}`.replace(/,\s*$/, ""),
    matchType: fmt.toLowerCase(),
    dateTimeGMT: new Date(Number(i.startDate)).toISOString(),
    teams: [n1, n2],
    teamInfo: [{ name: n1, shortname: i.team1?.teamSName }, { name: n2, shortname: i.team2?.teamSName }],
    score,
    status: upcoming ? "Match not started" : status,
    matchStarted: !upcoming,
    matchEnded: ended,
    series: String(i.seriesName ?? ""),
  };
}

/** Every match object in a Cricbuzz list page payload. */
function cbListMatches(html: string): CbListMatch[] {
  const t = parseRsc(html);
  const out = new Map<number, CbListMatch>();
  let at = 0;
  for (;;) {
    const k = t.indexOf('{"matchInfo":{"matchId":', at);
    if (k < 0) break;
    const raw = objectAt(t, k);
    at = k + 20;
    if (!raw) continue;
    try {
      const m = JSON.parse(raw) as CbListMatch;
      const id = m.matchInfo?.matchId;
      if (id && !out.has(id)) out.set(id, m);
    } catch { /* skip malformed */ }
  }
  return [...out.values()];
}

/** Live + upcoming fixtures from Cricbuzz, provider-shaped; [] on failure. */
export async function cricbuzzMatchList(idFor: (cbId: number) => string) {
  const pages = await Promise.all(["/cricket-match/live-scores", "/cricket-match/live-scores/upcoming-matches"].map(async (p) => {
    try {
      const r = await fetch(`${CB}${p}`, { headers: UA, signal: AbortSignal.timeout(12000) });
      return r.ok ? cbListMatches(await r.text()) : [];
    } catch { return []; }
  }));
  const seen = new Set<number>();
  const out = [];
  for (const m of pages.flat()) {
    const id = m.matchInfo?.matchId;
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const row = cbToProviderMatch(m, idFor);
    if (row) out.push(row);
  }
  return out;
}

type CbFinalCard = {
  status?: string;
  isMatchComplete?: boolean;
  matchComplete?: boolean;
  scoreCard?: { batTeamDetails?: { batTeamName?: string }; scoreDetails?: { runs?: number; wickets?: number; overs?: number } }[];
};
/** Final result from the backup source, shaped like the primary provider's match_info (null when unavailable). */
export async function cricbuzzFinalInfo(id: number) {
  const card = await getJson<CbFinalCard>(`/api/mcenter/scorecard/${id}`);
  if (!card?.scoreCard?.length) return null;
  const ended = !!(card.isMatchComplete || card.matchComplete);
  return {
    matchStarted: true,
    matchEnded: ended,
    status: String(card.status ?? ""),
    score: card.scoreCard.map((s, i) => ({
      inning: `${s.batTeamDetails?.batTeamName ?? ""} Inning ${i + 1}`,
      r: Number(s.scoreDetails?.runs ?? 0),
      w: Number(s.scoreDetails?.wickets ?? 0),
      o: Number(s.scoreDetails?.overs ?? 0),
    })),
  };
}
