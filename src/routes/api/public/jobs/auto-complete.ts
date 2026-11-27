import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

/** Scheduled: moves ended matches to Completed (freezes API points, settles real entries) without anyone opening the app. */
export const Route = createFileRoute("/api/public/jobs/auto-complete")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      POST: async ({ request }) => {
        const authFailure = await authenticateCronRequest(request);
        if (authFailure) return authFailure;
        const { runAutoFinalize } = await import("@/lib/contests.functions");
        const { readPublicComeFeed } = await import('@/lib/public-come-feed.server');
        await readPublicComeFeed();
        const result = await runAutoFinalize();
        return Response.json({ success: true, ...result });
      },
    },
  },
});
