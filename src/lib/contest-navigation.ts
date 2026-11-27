import type { Contest } from "./contest-model";

/** Carry the stored lookup identity across every contest exit. */
export function contestReturnMatch(contest: Pick<Contest, "match" | "match_key" | "provider_id">) {
  return {
    ...contest.match,
    matchKey: contest.match_key,
    ...(contest.provider_id ? { providerId: contest.provider_id } : {}),
  };
}
