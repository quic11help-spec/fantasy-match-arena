import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { recoverModuleLoad } from "./lib/module-recovery";

if (typeof window !== "undefined") {
  window.addEventListener("vite:preloadError", (event) => {
    // Never preventDefault: a swallowed import resolves to undefined and crashes the route.
    recoverModuleLoad((event as Event & { payload: unknown }).payload);
  });
  window.addEventListener("unhandledrejection", (event) => { recoverModuleLoad(event.reason); });
  window.addEventListener("error", (event) => { recoverModuleLoad(event.error ?? event.message); });
}

export const getRouter = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      // Keep data warm so screens open instantly from cache and refresh quietly.
      queries: { staleTime: 60_000, gcTime: 30 * 60_000, refetchOnWindowFocus: false, retry: 1 },
    },
  });

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreload: "intent",
    defaultPreloadDelay: 0,
    defaultPreloadStaleTime: 0,
    defaultPendingMs: 3000,
  });

  return router;
};
