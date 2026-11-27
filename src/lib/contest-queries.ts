import { queryOptions } from "@tanstack/react-query";
import { getContests } from "./contests.functions";
import type { QueryClient } from "@tanstack/react-query";
import type { Contest } from "./contest-model";
import { indOdiPresentation } from "./ind-odi-reference";
import { referenceTeamIdentity } from './reference-team-identity';
export const contestsQuery = (matchKey: string) => queryOptions({ queryKey: ["contests", matchKey], queryFn: async () => (await getContests({ data: { matchKey } })).map(indOdiPresentation).map(referenceTeamIdentity), staleTime: 60_000 });
export const contestQuery = (id: string) => queryOptions({ queryKey: ["contest", id], queryFn: async () => (await getContests({ data: { id } })).map(indOdiPresentation).map(referenceTeamIdentity)[0] ?? null, staleTime: 60_000 });

export async function warmMatchContests(client: QueryClient, matchKey: string) {
  const contests = await client.ensureQueryData(contestsQuery(matchKey));
  contests.forEach((contest) => client.setQueryData(contestQuery(contest.id).queryKey, contest));
  return contests;
}

export function cachedContest(client: QueryClient, id: string) {
  for (const [, rows] of client.getQueriesData<Contest[]>({ queryKey: ["contests"] })) {
    const contest = rows?.find((row) => row.id === id);
    if (contest) return contest;
  }
  return undefined;
}