import type { ContestPlayer } from "./contest-model";
/** Per-match display stats synced from the original app by scripts/sync_reference_stats.py. */
type RefPlayer = { name: string; short: string; side: string; credits: number; points: number; image: string | null; sel: number; c: number; vc: number; order: number; playedLast: boolean; role?: "WK" | "BAT" | "AR" | "BOWL" };
export type RefVenue = { venueName?: string; pitch?: string; goodFor?: string; avgRuns?: number; firstInningsAvgRuns?: number; secondInningsAvgRuns?: number };
/** Original's "Avg Score" = mean of first- and second-innings averages (151/139 → 145); falls back to avgRuns. */
export const venueAvg = (v: RefVenue) => v.firstInningsAvgRuns && v.secondInningsAvgRuns ? Math.round((v.firstInningsAvgRuns + v.secondInningsAvgRuns) / 2) : v.avgRuns;
type RefDoc = { home: string; away: string; start: number; venue: RefVenue; players: RefPlayer[] };
const docs = Object.values(import.meta.glob<RefDoc>("../data/reference-stats/*.json", { eager: true, import: "default" }));
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[^a-z ]/g, "").replace(/\s+/g, " ").trim();
const day = (ms: number) => new Date(ms).toISOString().slice(0, 10);
/** Saved doc for a fixture: same two team codes (either order) and same UTC start day. */
function referenceDoc(codes: string[], start: number): RefDoc | undefined {
  if (!start || codes.length < 2) return undefined;
  const set = new Set(codes.map((c) => c.toUpperCase()));
  return docs.find((d) => set.has(d.home.toUpperCase()) && set.has(d.away.toUpperCase()) && day(d.start) === day(start));
}
export const referenceVenue = (codes: string[], start: number) => referenceDoc(codes, start)?.venue;
function find(doc: RefDoc, name: string, side?: string) {
  // Never borrow another team's player stats: a player listed for one side must not be shown on the other.
  const pool = side ? doc.players.filter((p) => !p.side || p.side.toUpperCase() === side.toUpperCase()) : doc.players;
  const n = norm(name); const exact = pool.find((p) => norm(p.name) === n);
  if (exact) return exact;
  const parts = n.split(" "); const last = parts.at(-1) ?? ""; const first = parts[0]?.[0] ?? "";
  const hits = pool.filter((p) => { const q = norm(p.name).split(" "); return q.at(-1) === last && q[0]?.[0] === first; });
  return hits.length === 1 ? hits[0] : undefined;
}
/** Overlay credits, % selected, % C/VC, tour points and batting order onto a squad (by player name). */
export function applyReferenceStats<T extends ContestPlayer>(players: T[], codes: string[], start: number): T[] {
  const doc = referenceDoc(codes, start);
  if (!doc) return players;
  // Learn which reference team code each squad side label (e.g. "Australia") belongs to, by majority of name matches.
  const votes = new Map<string, Map<string, number>>();
  for (const p of players) { const r = p.side ? find(doc, p.name) : undefined; if (!r?.side || !p.side) continue;
    const m = votes.get(p.side) ?? new Map<string, number>(); m.set(r.side, (m.get(r.side) ?? 0) + 1); votes.set(p.side, m); }
  const sideCode = (side?: string) => { const m = side ? votes.get(side) : undefined; if (!m) return undefined;
    return [...m.entries()].sort((a, b) => b[1] - a[1])[0]?.[0]; };
  return players.map((p) => {
    const r = find(doc, p.name, sideCode(p.side));
    if (!r) return p;
    return { ...p, credits: r.credits, pastPoints: r.points, short: r.short, selPercent: r.sel, captainPercent: r.c, vicePercent: r.vc,
      ...(r.order ? { battingOrder: r.order } : {}), ...(r.role ? { role: r.role } : {}), ...(r.playedLast ? { playedLast: true } : {}), ...(!p.image && r.image ? { image: r.image } : {}) } as T;
  });
}
