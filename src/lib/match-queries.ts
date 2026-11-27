import { queryOptions } from "@tanstack/react-query";
import { getCompletedMatches, getLiveMatches } from "@/lib/cricket.functions";
import type { Match } from "@/components/come/MatchCard";

/** Shared, cached match lists so every screen opens instantly from cache. */
export const liveMatchesQuery = queryOptions({
  queryKey: ["live-matches"],
  staleTime: 20_000,
  refetchInterval: 30_000,
  queryFn: () => getLiveMatches().catch(() => [] as Match[]),
});
export const completedMatchesQuery = queryOptions({
  queryKey: ["completed-matches"],
  staleTime: 5 * 60_000,
  queryFn: () => getCompletedMatches().catch(() => [] as Match[]),
});
