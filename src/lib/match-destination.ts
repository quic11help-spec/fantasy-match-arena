import type { Match } from "@/components/come/MatchCard";

/** Joined is not a match stage: upcoming cards must still open team creation. */
export function matchDestination(match: Pick<Match, "time" | "won"> & { stage?: string }) {
  if (match.stage === "Completed" || match.time === "Completed" || match.won) return "/completed";
  if (match.stage === "Live" || match.time === "Live") return "/live";
  return "/match";
}