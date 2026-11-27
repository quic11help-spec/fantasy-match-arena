import type { Match } from "@/components/come/MatchCard";
import { TEAM_FLAG } from "@/components/come/Flag";
import { megaKey } from "@/lib/mega";

/** Headline leagues that count as big fixtures even with franchise sides. */
const BIG_SERIES = /\b(big bash|wbbl|bbl|ipl|indian premier league|psl|bpl|cpl|the hundred|sa20|mzansi|lpl|world cup|champions trophy|asia cup)\b/i;

/** Country side as the feed names it (senior, women's or U19); undefined for franchise teams. */
export function nationOf(name: string): string | undefined {
  const trimmed = name.trim();
  const base = trimmed.replace(/\s+(?:Women|Men|A|U19|Under-19|Under-19s)$/i, "").trim();
  return TEAM_FLAG[trimmed] ?? TEAM_FLAG[base];
}

/** Both sides are national teams — the fixtures users actually look for. */
export function isInternational(m: Match) {
  return !!nationOf(m.a.name) && !!nationOf(m.b.name);
}

/**
 * Browse lists show the good fixtures only: national sides, headline leagues, anything the
 * admin promoted and anything the user is already in. Small domestic leagues stay off.
 */
export function isFeaturedMatch(
  m: Match,
  opts: { megas?: Record<string, string> | null; joined?: Set<string> } = {},
) {
  if (m.footer) return true; // history screens keep their own lists
  if (m.referenceCard) return true; // owner's own screenshot fixtures
  if (opts.joined?.has(megaKey(m))) return true; // never hide a match the user is in
  if (opts.megas?.[megaKey(m)]) return true; // admin promoted this fixture
  if (BIG_SERIES.test(m.league)) return true;
  return isInternational(m);
}

/** Featured fixtures only; falls back to the full list so a browse screen is never empty. */
export function featuredMatches<T extends Match>(
  list: T[],
  opts: { megas?: Record<string, string> | null; joined?: Set<string> } = {},
): T[] {
  const keep = list.filter((m) => isFeaturedMatch(m, opts));
  return keep.length ? keep : list;
}
