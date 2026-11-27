import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { TopHeader } from "@/components/come/TopHeader";
import { CategoryBar } from "@/components/come/CategoryBar";
import { BottomNav } from "@/components/come/BottomNav";
import { LiveStrip } from "@/components/come/LiveStrip";
import { liveMatchesQuery } from "@/lib/match-queries";
import { isRunningLive, isMainMatch, megaQuery } from "@/lib/mega";
import { liveBoardQuery } from "@/lib/live-board";

export const Route = createFileRoute("/_authenticated/live-matches")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Live Matches – Come Sports" },
      { name: "description", content: "Every cricket match live right now with score and scoreboard." },
      { property: "og:title", content: "Live Matches – Come Sports" },
      { property: "og:description", content: "Live cricket scores and scoreboards." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LiveMatches,
});

function LiveMatches() {
  const { data = [] } = useQuery(liveMatchesQuery);
  const { data: megas } = useQuery(megaQuery);
  const { data: board } = useQuery(liveBoardQuery);
  const boardKeys = Object.keys(board?.matches ?? {});
  // Only main matches (India / Pakistan incl. women, Women's Big Bash, or admin-set Mega) so live points stay fast.
  const live = data.filter((m) => isRunningLive(m) && isMainMatch(m, megas, boardKeys));
  return (
    <div className="min-h-screen bg-night pb-24">
      <TopHeader />
      <CategoryBar />
      <h1 className="px-4 pt-4 font-mont text-[18px] font-bold text-night-text">Live Matches <span className="text-night-sub">({live.length})</span></h1>
      {live.length ? <LiveStrip matches={live} /> : <p className="px-6 py-16 text-center font-roboto text-[15px] text-night-sub">No match is live right now. Live matches will show here with their scoreboard.</p>}
      <BottomNav />
    </div>
  );
}
