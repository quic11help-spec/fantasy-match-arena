import { createFileRoute } from "@tanstack/react-router";

const ALLOWED = /(^|\.)(cricapi\.com|cricketdata\.org|cricbuzz\.com)$/;

/** Same-origin copy of a provider player photo so the app can cut out its background on a canvas. */
export const Route = createFileRoute("/player-photo")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: async ({ request }) => {
        const raw = new URL(request.url).searchParams.get("u") ?? "";
        let target: URL;
        try { target = new URL(raw); } catch { return new Response("Bad url", { status: 400 }); }
        if (target.protocol !== "https:" || !ALLOWED.test(target.hostname)) return new Response("Not allowed", { status: 400 });
        const res = await fetch(target.toString(), { signal: AbortSignal.timeout(8000) }).catch(() => null);
        const type = res?.headers.get("content-type") ?? "";
        if (!res?.ok || !type.startsWith("image/")) return new Response("Not found", { status: 404 });
        return new Response(res.body, { headers: { "Content-Type": type, "Cache-Control": "public, max-age=604800, immutable" } });
      },
    },
  },
});
