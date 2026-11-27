import type { PlayerScore } from "./contest-model";
import { confirmedLineups } from "./confirmed-lineups";
import { cricbuzzFeed, cricbuzzPlayingXI, dotBalls, resolveCricbuzzId, type CbCommentary, type CbScorecard } from "./cricbuzz";

/** Known provider fixture → Cricbuzz match ids (lookup otherwise automatic). */
export const cricbuzzIds: Record<string, number> = {
  "39dd598c-9c6b-4343-bf0d-646230dddc2e": 151334, // AUS v ENG ODI, 18 Nov 2026
  "2445a90a-eef7-467e-8cb6-75c4203a8e2c": 161223, // NZ v IND, 30 Oct 2026
  "4810ea7c-5434-4479-be60-4b77f9f6d2a0": 162713, // AS-W v MS-W, 31 Oct 2026
  "8d868342-e1d5-4f86-a4f0-093f6abab3f9": 161256, // NZ v IND 2nd ODI, 7 Nov 2026
  "3175e662-c49e-4cfa-8743-5d1940c91e08": 176243, // UTT v YLS 21st match, 15 Nov 2026
};

/**
 * Dream11 T20 fantasy points computed from the provider scorecard.
 * The provider's own ruleset under-scores (e.g. a 4-wicket haul ≈ 31), so the
 * app scores raw scorecard events itself. Dot balls are not in the scorecard.
 */
type Ref = { id?: string; name?: string };
type Bat = { batsman?: Ref; r?: number; b?: number; "4s"?: number; "6s"?: number; dismissal?: string | null; "dismissal-text"?: string };
type Bowl = { bowler?: Ref; o?: number; m?: number; r?: number; w?: number; eco?: number };
type Catch = { catcher?: Ref; catch?: number; cb?: number; stumped?: number; runout?: number; lbw?: number; bowled?: number };
type Inning = { batting?: Bat[]; bowling?: Bowl[]; catching?: Catch[] };

const num = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const tokens = (n: string) => n.toLowerCase().split(/\s+/).filter(Boolean);

export function strikeRateBonus(runs: number, balls: number) {
  if (balls < 10) return 0;
  const sr = (runs * 100) / balls;
  if (sr > 170) return 6;
  if (sr > 150) return 4;
  if (sr >= 130) return 2;
  if (sr < 50) return -6;
  if (sr < 60) return -4;
  if (sr < 70) return -2;
  return 0;
}

export function economyBonus(overs: number, eco: number) {
  if (overs < 2) return 0;
  if (eco < 5) return 6;
  if (eco < 6) return 4;
  if (eco <= 7) return 2;
  if (eco > 12) return -6;
  if (eco > 11) return -4;
  if (eco >= 10) return -2;
  return 0;
}

export function milestoneBonus(runs: number) {
  return runs >= 100 ? 16 : runs >= 75 ? 12 : runs >= 50 ? 8 : runs >= 25 ? 4 : 0;
}

export function wicketHaulBonus(w: number) {
  return w >= 5 ? 12 : w === 4 ? 8 : w === 3 ? 4 : 0;
}

/** Returns [] when the scorecard is unavailable, so callers keep their last good points. */
export function scorecardPoints(payload: unknown, lineup: string[] = []): PlayerScore[] {
  const res = payload as { status?: string; data?: { scorecard?: Inning[] } } | null;
  const innings = res?.status === "success" ? res.data?.scorecard ?? [] : [];
  if (!innings.length) return [];
  const pts = new Map<string, number>();
  const add = (name: string | undefined, v: number) => { const n = name?.trim(); if (n) pts.set(n, (pts.get(n) ?? 0) + v); };
  const bowled = new Set<string>();
  // Players per side: batting side of innings i fields in the other innings.
  const sides = innings.map((inn) => new Set((inn.batting ?? []).map((b) => b.batsman?.name?.trim() ?? "").filter(Boolean)));
  innings.forEach((inn) => (inn.bowling ?? []).forEach((w) => { const n = w.bowler?.name?.trim(); if (n) bowled.add(n); }));

  innings.forEach((inn, i) => {
    for (const b of inn.batting ?? []) {
      const n = b.batsman?.name; const r = num(b.r);
      add(n, r + 4 * num(b["4s"]) + 6 * num(b["6s"]) + milestoneBonus(r) + strikeRateBonus(r, num(b.b)));
      if (r === 0 && b.dismissal && n && !bowled.has(n.trim())) add(n, -2);
    }
    const fielders = new Set<string>([...(inn.bowling ?? []).map((w) => w.bowler?.name?.trim() ?? ""), ...(innings.length > 1 ? sides[i === 0 ? 1 : 0] ?? [] : [])].filter(Boolean));
    for (const w of inn.bowling ?? []) {
      const wk = num(w.w);
      add(w.bowler?.name, 30 * wk + wicketHaulBonus(wk) + 12 * num(w.m) + economyBonus(num(w.o), num(w.eco)));
    }
    for (const c of inn.catching ?? []) {
      let n = c.catcher?.name?.trim();
      if (!n) continue;
      // Provider sometimes lists a fielder under an alternate name; map it to the matching XI player.
      if (!fielders.has(n)) {
        const t = tokens(n);
        const match = [...fielders].filter((f) => tokens(f).filter((x) => t.includes(x)).length >= 2);
        if (match.length === 1) n = match[0];
      }
      const ct = num(c.catch) + num(c.cb);
      add(n, 8 * ct + (ct >= 3 ? 4 : 0) + 8 * (num(c.lbw) + num(c.bowled)) + 12 * num(c.stumped) + 6 * num(c.runout));
    }
  });
  return finalize(pts, lineup);
}

/** Adds lineup-only players at 0 (skipping aliases of scored players) and the +4 announced-lineup bonus. */
function finalize(pts: Map<string, number>, lineup: string[]): PlayerScore[] {
  for (const raw of lineup) {
    const n = raw?.trim();
    if (!n || pts.has(n)) continue;
    const t = tokens(n);
    if ([...pts.keys()].some((k) => tokens(k).filter((x) => t.includes(x)).length >= 2)) continue; // alias of a scored player
    pts.set(n, 0);
  }
  for (const n of pts.keys()) pts.set(n, (pts.get(n) ?? 0) + 4);
  return [...pts].map(([name, p]) => ({ name, pts: p })).sort((a, b) => b.pts - a.pts);
}

/** Map a second-source name onto the lineup spelling used in saved teams. */
export function canonicalName(name: string, lineup: string[]): string {
  const n = name.trim();
  if (!n || lineup.includes(n)) return n;
  const t = tokens(n);
  const two = lineup.filter((l) => tokens(l).filter((x) => t.includes(x)).length >= 2);
  if (two.length === 1) return two[0]!;
  const last = t[t.length - 1];
  const init = t[0]?.[0];
  const loose = lineup.filter((l) => { const lt = tokens(l); return lt[lt.length - 1] === last && lt[0]?.[0] === init; });
  return loose.length === 1 ? loose[0]! : n;
}

const fielderNames = (desc = "") => {
  const ro = /run out \(([^)]+)\)/i.exec(desc);
  if (ro) return ro[1]!.split("/").map((s) => s.trim()).filter(Boolean);
  const c = /^(?:c|st)\s+(.+?)\s+b\s+/i.exec(desc.trim());
  return c ? [c[1]!.replace(/^†/, "").trim()] : [];
};

/**
 * Full Dream11 T20 points from the second source, including dot balls (+1)
 * and direct-hit run outs (+12; otherwise last two fielders +6 each).
 * `idName` maps Cricbuzz player ids to the primary provider's names.
 */
export function cricbuzzPoints(card: CbScorecard, comms: CbCommentary[], idName: Map<number, string>, lineup: string[] = []): PlayerScore[] {
  const innings = card.scoreCard ?? [];
  if (!innings.length) return [];
  const names = new Map<number, string>(idName);
  for (const inn of innings) {
    for (const b of Object.values(inn.batTeamDetails?.batsmenData ?? {})) if (b.batId && !names.has(b.batId)) names.set(b.batId, b.batName);
    for (const w of Object.values(inn.bowlTeamDetails?.bowlersData ?? {})) if (w.bowlerId && !names.has(w.bowlerId)) names.set(w.bowlerId, w.bowlName);
  }
  const nameOf = (id: number | undefined, fallback?: string) => canonicalName((id && names.get(id)) || fallback || "", lineup);
  const pts = new Map<string, number>();
  const add = (n: string, v: number) => { if (n) pts.set(n, (pts.get(n) ?? 0) + v); };
  const catches = new Map<string, number>();
  const bowledIds = new Set<number>();
  innings.forEach((inn) => Object.values(inn.bowlTeamDetails?.bowlersData ?? {}).forEach((w) => w.bowlerId && bowledIds.add(w.bowlerId)));
  const dots = dotBalls(comms);

  for (const inn of innings) {
    for (const b of Object.values(inn.batTeamDetails?.batsmenData ?? {})) {
      const code = (b.wicketCode ?? "").toUpperCase();
      const batted = num(b.balls) > 0 || !!code || /not out/i.test(b.outDesc ?? "");
      if (!batted) continue;
      const n = nameOf(b.batId, b.batName); const r = num(b.runs);
      add(n, r + 4 * num(b.fours) + 6 * num(b.sixes) + milestoneBonus(r) + strikeRateBonus(r, num(b.balls)));
      if (r === 0 && code && code !== "RETIRED" && !bowledIds.has(b.batId)) add(n, -2);
      const fNames = fielderNames(b.outDesc);
      const fIds = [b.fielderId1, b.fielderId2, b.fielderId3].filter((x): x is number => !!x);
      const fielder = (i: number) => nameOf(fIds[i], fNames[i]);
      if (code === "CAUGHT") { const f = fielder(0); add(f, 8); catches.set(f, (catches.get(f) ?? 0) + 1); }
      if (code === "CAUGHTBOWLED") { const f = nameOf(b.bowlerId); add(f, 8); catches.set(f, (catches.get(f) ?? 0) + 1); }
      if (code === "LBW" || code === "BOWLED") add(nameOf(b.bowlerId), 8);
      if (code === "STUMPED") add(fielder(0), 12);
      if (code === "RUNOUT") {
        const count = Math.max(fIds.length, fNames.length);
        if (count === 1) add(fielder(0), 12);
        else for (let i = Math.max(0, count - 2); i < count; i++) add(fielder(i), 6);
      }
    }
    for (const w of Object.values(inn.bowlTeamDetails?.bowlersData ?? {})) {
      const wk = num(w.wickets);
      add(nameOf(w.bowlerId, w.bowlName), 30 * wk + wicketHaulBonus(wk) + 12 * num(w.maidens) + economyBonus(num(w.overs), num(w.economy)) + (dots.get(w.bowlerId) ?? 0));
    }
  }
  for (const [n, c] of catches) if (c >= 3) add(n, 4);
  pts.delete("");
  return finalize(pts, lineup);
}

type ProviderCard = { status?: string; data?: { teams?: string[]; teamInfo?: { name?: string; shortname?: string }[]; dateTimeGMT?: string; scorecard?: Inning[] } };
/** Provider player ids → names, keyed by the Cricbuzz id the provider attaches. */
function providerIdNames(card: ProviderCard | null) {
  const m = new Map<number, string>();
  const put = (r?: Ref & { cricbuzz_id?: string }) => { const id = Number(r?.cricbuzz_id); const n = r?.name?.trim(); if (id && n && !m.has(id)) m.set(id, n); };
  for (const inn of card?.data?.scorecard ?? []) {
    for (const b of inn.batting ?? []) { put(b.batsman); put((b as { bowler?: Ref }).bowler); put((b as { catcher?: Ref }).catcher); }
    for (const w of inn.bowling ?? []) put(w.bowler);
    for (const c of inn.catching ?? []) put(c.catcher);
  }
  return m;
}

const lineupCache = new Map<string, { at: number; names: string[] }>();
const cardCache = new Map<string, { at: number; card: ProviderCard | null }>();
export type ProviderCacheState = { card?: { at: number; card: ProviderCard | null }; lineup?: { at: number; names: string[] } };
/** In-memory provider data for one match, so a shared store can persist it across server instances. */
export function providerCacheState(id: string): ProviderCacheState {
  const card = cardCache.get(id); const lineup = lineupCache.get(id);
  return { ...(card?.card?.status === "success" ? { card } : {}), ...(lineup?.names.length ? { lineup } : {}) };
}
/** Seed an empty instance with the last good provider data (keeps its original age so fresh data is still requested). */
export function primeProviderCache(id: string, s: ProviderCacheState) {
  if (s.card?.card?.status === "success" && !cardCache.has(id)) cardCache.set(id, s.card);
  if (s.lineup?.names.length && !lineupCache.has(id)) lineupCache.set(id, s.lineup);
}
/**
 * Fetch and score a match. Uses the near-real-time second source (with dot
 * balls) when the fixture can be matched; otherwise the primary scorecard.
 * [] when both are unavailable, so callers keep their last good points.
 */
export async function fetchDream11Points(key: string, id: string, lineupTtlMs = 10 * 60_000): Promise<PlayerScore[]> {
  const enc = encodeURIComponent(id);
  const cachedLineup = lineupCache.get(id);
  const needLineup = !cachedLineup || Date.now() - cachedLineup.at > lineupTtlMs;
  const cached = cardCache.get(id);
  // The primary card is only needed for names when the second source is live; refresh it less often.
  const needCard = !cached || Date.now() - cached.at > (lineupTtlMs === 0 ? 0 : 60_000);
  const [fresh, lineup] = await Promise.all([
    needCard ? fetch(`https://api.cricapi.com/v1/match_scorecard?apikey=${key}&id=${enc}`, { signal: AbortSignal.timeout(15000) }).then((r) => r.json() as Promise<ProviderCard>).catch(() => null) : Promise.resolve(null),
    needLineup
      ? fetch(`https://api.cricapi.com/v1/match_points?apikey=${key}&id=${enc}&ruleset=0`, { signal: AbortSignal.timeout(15000) }).then((r) => r.json()).catch(() => null)
      : Promise.resolve(null),
  ]);
  if (needCard && fresh?.status === "success") cardCache.set(id, { at: Date.now(), card: fresh });
  const card = (fresh?.status === "success" ? fresh : null) ?? cached?.card ?? fresh;
  if (needLineup) {
    const names = ((lineup as { data?: { totals?: { name?: string }[] } } | null)?.data?.totals ?? []).map((t) => t.name?.trim() ?? "").filter(Boolean);
    if (names.length) lineupCache.set(id, { at: Date.now(), names });
  }
  const names = [...new Set([...(lineupCache.get(id)?.names ?? []), ...(confirmedLineups[id] ?? [])])];
  const d = card?.data;
  // A known Cricbuzz id still scores when the primary provider is unavailable (e.g. its daily hit limit).
  if (d?.teams?.length === 2 || cricbuzzIds[id]) {
    const cbId = cricbuzzIds[id] ?? (d?.teams ? await resolveCricbuzzId(id, d.teams, (d.teamInfo ?? []).map((t) => t.shortname ?? ""), d.dateTimeGMT) : null);
    const [feed, xi] = cbId ? await Promise.all([cricbuzzFeed(cbId), cricbuzzPlayingXI(cbId)]) : [null, [] as string[]];
    if (feed) {
      const scored = cricbuzzPoints(feed.card, feed.comms, providerIdNames(card), [...new Set([...names, ...xi])]);
      if (scored.length) return scored;
    }
  }
  return scorecardPoints(card, names);
}

/** Current-innings ball-by-ball view (batters, bowler, recent balls) from the second source. */
export async function fetchLiveFeed(key: string, id: string) {
  let card = cardCache.get(id)?.card;
  if (!card) {
    const fresh = await fetch(`https://api.cricapi.com/v1/match_scorecard?apikey=${key}&id=${encodeURIComponent(id)}`, { signal: AbortSignal.timeout(15000) }).then((r) => r.json() as Promise<ProviderCard>).catch(() => null);
    if (fresh?.status === "success") { cardCache.set(id, { at: Date.now(), card: fresh }); card = fresh; }
  }
  const d = card?.data;
  if (d?.teams?.length !== 2 && !cricbuzzIds[id]) return null;
  const cbId = cricbuzzIds[id] ?? (d?.teams ? await resolveCricbuzzId(id, d.teams, (d.teamInfo ?? []).map((t) => t.shortname ?? ""), d.dateTimeGMT) : null);
  return cbId ? await cricbuzzFeed(cbId) : null;
}
