import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { TopHeader } from "@/components/come/TopHeader";
import { BottomNav } from "@/components/come/BottomNav";
import { MatchCard, type Match } from "@/components/come/MatchCard";
import { recommended } from "@/lib/come-data";
import { isLiveMatch, megaKey, megaQuery } from "@/lib/mega";
import { featuredMatches } from "@/lib/featured-matches";
import { myContestsQuery } from "@/lib/my-contests";
import { useQuery } from "@tanstack/react-query";
import { liveMatchesQuery } from "@/lib/match-queries";
import { userIdQuery } from "@/lib/auth-queries";
import { ownerUpcomingMatches } from "@/lib/owner-upcoming-reference";
import { ArrowDownUp, ChevronDown, ChevronLeft, Filter, ChevronsUp } from "lucide-react";
import { CricketIcon, FootballIcon, KabaddiIcon } from "@/components/come/sport-icons";
import { Button } from "@/components/ui/button";
import { publicComeFeedQuery } from "@/lib/public-come-feed.queries";
import { mergePublicComeMatches } from "@/lib/public-come-feed";

export const Route = createFileRoute("/_authenticated/matches")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "All Matches – Come Sports" },
      { name: "description", content: "Every upcoming fantasy cricket match on Come Sports." },
      { property: "og:title", content: "All Matches – Come Sports" },
      { property: "og:description", content: "Every upcoming fantasy cricket match." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AllMatches,
});

function AllMatches() {
  const { data: publicFeed } = useQuery(publicComeFeedQuery);
  const [sport, setSport] = useState("Cricket");
  const [order, setOrder] = useState("Recommended");
  const [series, setSeries] = useState("");
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 500);
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  const { data: liveData = [] } = useQuery(liveMatchesQuery);
  const { data: megas = {} } = useQuery(megaQuery);
  const { data: mine = [] } = useQuery(myContestsQuery);
  const { data: userId = "" } = useQuery(userIdQuery);
  const live = liveData.length ? liveData : null;
  const list = featuredMatches(
    mergePublicComeMatches(
      ownerUpcomingMatches(live ?? recommended, userId),
      publicFeed?.matches ?? [],
      Date.now(),
      !!publicFeed?.matchesAt,
    ).filter((m) => !m.footer && !isLiveMatch(m)),
    { megas, joined: new Set(mine.map((m) => megaKey(m))) },
  );
  const far = (m: Match) => !!m.start && m.start - Date.now() > 48 * 3600_000;
  const leagues = [...new Set(list.map((m) => m.league))];
  const visible = list.filter((m) => !series || m.league === series);
  // Upcoming fixtures always show date-wise (soonest first), whatever order tab is open.
  visible.sort((a, b) => (a.start ?? 0) - (b.start ?? 0));
  return (
    <div className="min-h-screen bg-paper pb-24 font-roboto">
      <TopHeader />
      <div className="sticky top-[58px] z-30 bg-night px-4 py-4 text-night-text">
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" size="icon">
            <Link to="/home" aria-label="Back">
              <ChevronLeft className="size-6" />
            </Link>
          </Button>
          <h1 className="text-[18px] font-bold">All Matches</h1>
        </div>
        <div className="absolute left-0 right-0 top-full bg-paper text-ink">
          <div className="home-sport-tabs" role="tablist" aria-label="Sports">
            {(["Cricket", "Football", "Kabaddi"] as const).map((label) => {
              const a = sport === label;
              const I = label === "Cricket" ? CricketIcon : label === "Football" ? FootballIcon : KabaddiIcon;
              return (
                <button key={label} type="button" role="tab" aria-selected={a} onClick={() => setSport(label)} className="home-sport-tab" data-active={a || undefined}>
                  <span className="home-sport-tab-label">
                    <I className="home-sport-tab-icon" active={a} />
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="flex gap-3 border-b border-paper-line px-4 py-4">
            <label className="relative flex h-8 items-center gap-2 rounded-full border border-ink-body bg-paper-box px-3">
              <ArrowDownUp className="size-4" />
              <select
                aria-label="Match order"
                value={order}
                onChange={(e) => setOrder(e.target.value)}
                className="max-w-[125px] appearance-none bg-transparent pr-4 text-[15px] outline-none"
              >
                <option>Recommended</option>
                <option>Starting Soon</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 size-3" />
            </label>
            <label className="relative flex h-8 min-w-0 items-center gap-2 rounded-full border border-paper-line px-3">
              <Filter className="size-4" />
              <select
                aria-label="Series"
                value={series}
                onChange={(e) => setSeries(e.target.value)}
                className="max-w-[90px] appearance-none bg-transparent pr-4 text-[15px] outline-none"
              >
                <option value="">Series</option>
                {leagues.map((league) => (
                  <option key={league}>{league}</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 size-3" />
            </label>
          </div>
        </div>
      </div>
      <div className="space-y-4 px-4 pt-[128px]">
        {sport === "Cricket" ? (
          <>
            {visible.filter((m) => !far(m)).map((m) => (
              <MatchCard key={m.id} m={m} />
            ))}
            {visible
              .filter(far)
              .sort((a, b) => (a.start ?? 0) - (b.start ?? 0))
              .map((m) => (
                <MatchCard key={m.id} m={{ ...m, dim: true }} hideMega />
              ))}
          </>
        ) : (
          <p className="py-12 text-center text-ink-body">No upcoming matches</p>
        )}
      </div>
      {scrolled && (
        <Button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed bottom-20 left-1/2 z-40 -translate-x-1/2 rounded-full bg-night-panel px-5 text-night-text"
        >
          <ChevronsUp />
          BACK TO TOP
        </Button>
      )}
      <BottomNav />
    </div>
  );
}
