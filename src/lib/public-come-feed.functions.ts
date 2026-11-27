import { createServerFn } from "@tanstack/react-start";

export const getPublicComeFeed = createServerFn({ method: "GET" }).handler(async () => {
  const { readPublicComeFeed } = await import("./public-come-feed.server");
  return readPublicComeFeed();
});
