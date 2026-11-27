import { queryOptions } from "@tanstack/react-query";
import { getPublicComeFeed } from "./public-come-feed.functions";

export const publicComeFeedQuery = queryOptions({
  queryKey: ["public-come-presentation"],
  queryFn: () => getPublicComeFeed(),
  staleTime: 120000,
  refetchInterval: 120000,
  refetchOnWindowFocus: "always",
  refetchOnReconnect: "always",
});
