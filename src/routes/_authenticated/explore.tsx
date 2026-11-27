import { useSwipe } from "@/hooks/use-swipe";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight } from "lucide-react";
import { LineupShirt } from "@/components/come/sport-icons";
import { ExploreNav } from "@/components/come/ExploreNav";
import { TopHeader } from "@/components/come/TopHeader";
import { CategoryBar } from "@/components/come/CategoryBar";
import { Flag } from "@/components/come/Flag";
import { Countdown, cleanLeague } from "@/components/come/MatchCard";
import { LiveWins, LiveBets } from "@/components/come/ExploreLive";
import { liveMatchesQuery } from "@/lib/match-queries";
import { featuredMatches } from "@/lib/featured-matches";
import { matchDestination } from "@/lib/match-destination";
import refRtp from "@/assets/explore/slide-rtp.png.asset.json";
import refRace from "@/assets/explore/slide-race.png.asset.json";
import refRefer from "@/assets/explore/slide-refer.png.asset.json";
import refAusEng from "@/assets/explore/slide-aus-eng.png.asset.json";
import refRummy from "@/assets/explore/slide-rummy.png.asset.json";

// Current verified original Explore slides.
// A dated match slide drops out when that match starts (27 Nov 1:45 PM IST).
const ALL_SLIDES: { src: string; to: "/casino" | "/race" | "/home" | "/refer" | "/games"; until?: number }[] = [
  { src: refRtp.url, to: "/casino" },
  { src: refRace.url, to: "/race" },
  { src: refAusEng.url, to: "/home", until: Date.parse("2026-11-27T13:45:00+05:30") },
  { src: refRefer.url, to: "/refer" },
  { src: refRummy.url, to: "/games" },
];
import hotLudo from "@/assets/explore/hot-ludo.jpg.asset.json";
import hotGems from "@/assets/explore/hot-gems500.jpg.asset.json";
import hot7up from "@/assets/explore/hot-7up.jpg.asset.json";
import fantasyTile from "@/assets/explore/fantasy-tile.webp.asset.json";
import { LiveTile, LiveTitle, LoadMore } from "@/components/come/LiveTiles";
import payoutBanner from "@/assets/explore/come-to-win-payout.png.asset.json";
import responsibleBanner from "@/assets/explore/come-to-win-responsible.png.asset.json";
const tiles = import.meta.glob<{ url: string }>("@/assets/casino/*.asset.json", { eager: true, import: "default" });
const t = (n: string) => Object.entries(tiles).find(([k]) => k.endsWith(`/${n}.webp.asset.json`))?.[1].url ?? "";
import { SiteFooter } from "@/components/come/SiteFooter";

export const Route = createFileRoute("/_authenticated/explore")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Come – Explore" },
      { name: "description", content: "Explore originals, hot picks, fantasy matches and live wins on Come." },
      { property: "og:title", content: "Come – Explore" },
      { property: "og:description", content: "Originals, hot picks, fantasy matches and live wins." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Explore,
});

function Explore() {
  const [slide, setSlide] = useState(0);
  const nav = useNavigate();
  useEffect(() => {
    const t = setInterval(() => setSlide((s) => s + 1), 4000);
    return () => clearInterval(t);
  }, [slide]);
  const swipe = useSwipe(() => setSlide((v) => v + 1), () => setSlide((v) => v + 1000 - 1));
  const { data: feed = [] } = useQuery(liveMatchesQuery);
  const fantasy = featuredMatches(feed.filter((m) => m.time !== "Live")).slice(0, 3);

  return (
    <div className="min-h-screen bg-night pb-[80px]">
      <TopHeader />
      <ExploreNav />
      <CategoryBar />
      <div className="touch-pan-y px-[14px] pt-3" {...swipe}>
        {(() => {
          const SLIDES = ALL_SLIDES.filter((x) => !x.until || Date.now() < x.until);
          const cur = SLIDES[slide % SLIDES.length];
          if (!cur) return null;
          return <img src={cur.src} alt="Featured" onClick={() => nav({ to: cur.to })} className="block aspect-[720/342] w-full cursor-pointer rounded-[12px] object-cover" />;
        })()}
      </div>
      <LiveWins />
      <div className="pt-1 font-mont">
        <LiveTitle t="Recently Played" accent="text-brand-green" />
        <div className="grid grid-cols-4 gap-[13.6px] px-[13.6px]">
          <LiveTile src={t("r-limbo")} name="Limbo" base={347} />
          <Link to="/home" preload="intent" className="min-w-0"><LiveTile src={fantasyTile.url} name="Fantasy" base={99000} compact asLink /></Link>
          <LiveTile src={t("r-aviator")} name="Aviator" base={1869} />
          <LiveTile src={t("r-dice")} name="Dice" base={359} />
        </div>
        <LoadMore />
        <LiveTitle t="Originals - 99%RTP(9)" />
        <div className="grid grid-cols-3 gap-[13.6px] px-[13.6px]">
          {([["mines", "Mines", 843], ["chicken", "Chicken", 525], ["aviator-o", "Aviator", 597], ["dice", "Dice", 359], ["limbo", "Limbo", 347], ["wheel", "Wheel", 419]] as const).map(([k, n, b]) => <LiveTile key={k} src={t(k)} name={n} base={b} />)}
        </div>
        <LoadMore />
        <LiveTitle t="Hot Picks(52)" />
        <div className="grid grid-cols-3 gap-[13.6px] px-[13.6px]">
          {([["aviator", "Aviator", 1869], ["garuda1000", "Fortune Garuda 1000", 2072], ["chicken2", "Chicken Road2", 1008]] as const).map(([k, n, b]) => <LiveTile key={k} src={t(k)} name={n} base={b} />)}
          <LiveTile src={hotLudo.url} name="Ludo" base={2469} />
          <LiveTile src={hotGems.url} name="Fortune Gems 500" base={475} />
          <LiveTile src={hot7up.url} name="7UP 7DOWN" base={600} />
        </div>
      </div>

      {/* Original 384px measurements divided by the 0.88 frame zoom. */}
      <section className="px-[13.6px] pt-[20.5px] font-mont">
        <div className="flex h-[17px] items-center justify-between">
          <h2 className="text-[17.05px] font-semibold text-night-text"><i className="not-italic text-brand-teal">F</i>antasy</h2>
          <Link to="/home" className="text-[15.9px] font-medium text-brand-teal">View All</Link>
        </div>
        <div className="mt-[14.8px] space-y-[15.9px]">
          {fantasy.map((m) => (
            <Link key={m.id} to={matchDestination(m)} search={{ m: JSON.stringify(m), tab: "contests" }} preload="intent" className="block rounded-[11.4px] bg-home-card px-[17px] pb-[17px] pt-[17px]">
              <div className="flex items-center gap-[5.7px] text-[13.64px] font-medium text-night-tertiary">
                <span className="truncate">{cleanLeague(m.league)}</span><ChevronRight className="h-[15.9px] w-[15.9px] shrink-0" />
                <LineupShirt className="ml-auto h-[18.2px] w-[18.2px] shrink-0" />
              </div>
              <div className="mt-[11.4px] grid grid-cols-[1fr_auto] items-center rounded-[9.1px] bg-night/60 px-[11.4px] py-[13.6px]">
                <div className="min-w-0 space-y-[17px] border-r border-home-card-line pr-2">
                  {[m.a, m.b].map((t) => (
                    <div key={t.code} className="flex min-w-0 items-center gap-[8px] text-night-text">
                      <Flag code={t.flag} img={t.img} team={t.code} size={22.7} />
                      <b className="shrink-0 pr-[4.5px] text-[14.77px] font-semibold">{t.code}</b>
                      <span className="truncate text-[12.5px] font-medium text-night-tertiary">{t.name}</span>
                    </div>
                  ))}
                </div>
                <div className="pl-3"><Countdown m={m} explore /></div>
              </div>
              {m.prize && m.prize !== "soon" && <p className="mt-[11.4px] text-[14.77px] font-semibold text-brand-yellow">{m.prize}</p>}
            </Link>
          ))}
        </div>
      </section>

      <LiveBets />
      <section className="font-mont">
        <LiveTitle t="COME TO WIN" />
        <div className="space-y-[22.7px] px-[13.6px]">
          <img src={payoutBanner.url} alt="Total verified payout" width={720} height={240} onClick={() => nav({ to: "/fantasy-record" })} className="block aspect-[3/1] w-full cursor-pointer rounded-[11.4px] object-cover" />
          <img src={responsibleBanner.url} alt="Responsible gaming" width={720} height={240} className="block aspect-[3/1] w-full rounded-[11.4px] object-cover" />
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
