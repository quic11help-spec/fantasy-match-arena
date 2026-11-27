import { queryOptions } from "@tanstack/react-query";
import { listMatchPosters } from "@/lib/cricket.functions";

export const matchPostersQuery = queryOptions({
  queryKey: ["match-posters"],
  queryFn: () => listMatchPosters().catch(() => []),
  staleTime: 10 * 60_000,
});
