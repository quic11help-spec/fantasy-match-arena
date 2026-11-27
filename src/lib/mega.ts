import { queryOptions, useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Match } from "@/components/come/MatchCard";

/** Stable key for a match across API/sample data (teams + IST date). */
export const megaKey = (m: Pick<Match, "a" | "b" | "start" | "day" | "matchKey">) => {
  if (m.matchKey) return m.matchKey;
  const d = m.start ? new Date(m.start).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }) : m.day;
  return `${[m.a.code, m.b.code].sort().join("-")}@${d}`;
};

export const megaQuery = queryOptions({
  queryKey: ["match-megas"],
  staleTime: 60_000,
  queryFn: async () => ((await supabase.from("app_settings").select("match_megas").eq("id", 1).single()).data?.match_megas ?? {}) as Record<string, string>,
});

/** Admin-set Mega wins over the automatic one. */
export function useMega(m: Match | null | undefined) {
  const { data } = useQuery(megaQuery);
  if (!m) return undefined;
  return (data && data[megaKey(m)]) || m.prize;
}

export const isLiveMatch = (m: Match, now = Date.now()) => !m.footer && !!m.start && m.start <= now && !m.delayed; // delayed: feed says started but no ball bowled (rain)

/** Truly live right now: started, not finished, and the score service is sending a score. */
export const isRunningLive = (m: Match, now = Date.now()) => isLiveMatch(m, now) && !!(m.score?.a || m.score?.b) && !/won by|match drawn|abandon|no result|tied/i.test(m.status ?? "");
const teamsKey = (m: Pick<Match, "a" | "b">) => [m.a.code, m.b.code].sort().join("-");
/** Same fixture (teams + IST date) — used to find the user's joined contest for a live match. */
export const sameFixture = (x: Match, y: Match) => teamsKey(x) === teamsKey(y) && megaKey(x).split("@")[1] === megaKey(y).split("@")[1];

const BIG2 = /^(IND|PAK)/i;
const BIG_NAME = /\b(india|pakistan)\b/i;
/**
 * "Main" match = India or Pakistan (men or women), Women's Big Bash, or any match the admin
 * gave its own Mega / live board. Only these show as live and pull live points.
 */
export function isMainMatch(m: Match, megas?: Record<string, string> | null, boardKeys?: string[]) {
  const k = megaKey(m);
  if (megas?.[k] || boardKeys?.includes(k)) return true;
  if (/big bash/i.test(m.league ?? "")) return true;
  return [m.a, m.b].some((t) => BIG2.test(t.code) || BIG_NAME.test(t.name ?? ""));
}
