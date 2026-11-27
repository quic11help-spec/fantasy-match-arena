import type { Match } from "@/components/come/MatchCard";
import { megaKey } from "./mega";
import { CONTEST_SECTIONS, type ContestTemplate } from "./contest-catalog";

/** One match's contest list copied from the original app (scripts/sync_reference_contests.py). */
type RefRow = { kind: ContestTemplate["kind"]; entry: number; pool: number; first: number; spots: number; left: number; maxTeams: number; winPct: number; maxPool: number };
export type RefMega = RefRow;
type RefFile = { key: string; mega: RefMega | null; sections: { title: string; showNum: number; contests: (RefRow & { slug: string })[] }[] };

const files = import.meta.glob<RefFile>("../data/reference-contests/*.json", { eager: true, import: "default" });
const byKey = new Map(Object.values(files).map((f) => [f.key, f]));

const toTemplate = (r: RefRow & { slug: string }): ContestTemplate => ({
  slug: r.slug, kind: r.kind, entry: r.entry, spots: r.spots, pool: r.pool, first: r.first, maxTeams: r.maxTeams,
  filled: Math.max(0, r.spots - r.left), winPct: r.winPct, maxPool: r.maxPool,
});

/** Contest sections for this match: the original app's own list when copied, else the shared default list. */
export function matchSections(m: Pick<Match, "a" | "b" | "start" | "day" | "matchKey">): { title: string; contests: ContestTemplate[] }[] {
  const f = byKey.get(megaKey(m));
  if (!f?.sections.length) return CONTEST_SECTIONS;
  return f.sections.map((s) => ({ title: s.title, contests: s.contests.slice(0, Math.max(1, s.showNum)).map(toTemplate) }));
}
/** Original Mega for this match (pool, spots, 1st prize, winners %), when copied. */
export function matchMega(m: Pick<Match, "a" | "b" | "start" | "day" | "matchKey">): RefMega | null {
  return byKey.get(megaKey(m))?.mega ?? null;
}
/** Template lookup that also knows this match's copied contests, so join/settlement use the same values shown. */
export function matchTemplate(m: Pick<Match, "a" | "b" | "start" | "day" | "matchKey">, slug: string): ContestTemplate | undefined {
  return matchSections(m).flatMap((s) => s.contests).find((c) => c.slug === slug);
}

/** Read-only Mega card until the real paid contest is available; never a joinable identity. */
export function referenceMegaPreview(match: Match) {
  const ref = matchMega(match);
  if (!ref) return null;
  return {
    id: 'reference-mega-preview', match_key: megaKey(match), provider_id: match.providerId ?? null,
    match, title: 'Guaranteed', prize: `₹${ref.pool.toLocaleString('en-IN')}`, entry_fee: ref.entry,
    total_spots: ref.spots, entries: [], private_testing: false, finalized_at: null, final_snapshot: null,
    payout_config: { totalTeams: ref.spots, entryFee: ref.entry, poolPercent: 100, fixedPool: ref.pool,
      maxTeams: ref.maxTeams, board: { filled: ref.spots - ref.left }, display: { first: ref.first, winPct: ref.winPct, maxPool: ref.maxPool } },
  };
}
