import { useSwipe } from "@/hooks/use-swipe";
import { isLiveMatch, megaKey, megaQuery } from "@/lib/mega";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ChevronRight, Gamepad2, Database, Headset, Tv } from "lucide-react";
import kabaddiComing from "@/assets/kabaddi-coming.webp";
import footballComing from "@/assets/football-coming.webp";
import { TopHeader } from "@/components/come/TopHeader";
import { CategoryBar } from "@/components/come/CategoryBar";
import { HomePullRefresh } from "@/components/come/HomePullRefresh";
import { BottomNav } from "@/components/come/BottomNav";
import { MatchCard, Countdown } from "@/components/come/MatchCard";
import { popular, recommended, startingSoon, isWithin2Days } from "@/lib/come-data";
import { accountHistoryReference } from "@/lib/account-history-reference";
import { homeMatchCards, savedMatchesPending } from "@/lib/home-match-cards";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { warmMatchContests } from "@/lib/contest-queries";
import { liveMatchesQuery } from "@/lib/match-queries";
import { preparePaidContest } from "@/lib/entries.functions";
import { getMatchSquad } from "@/lib/cricket.functions";
import { myWinsQuery } from "@/lib/my-wins";
import { capOwnerOldWins } from "@/lib/owner-old-wins";
import { myContestsQuery, currentContestCards } from "@/lib/my-contests";
import { Flag } from "@/components/come/Flag";
import { matchDestination } from "@/lib/match-destination";
import { userIdQuery } from "@/lib/auth-queries";
import { ownerHomeMatches, OWNER_RANK_REFERENCE } from "@/lib/owner-rank-reference";
import { ownerUpcomingMatches } from "@/lib/owner-upcoming-reference";
import { featuredMatches } from "@/lib/featured-matches";
import { CricketIcon, FootballIcon, KabaddiIcon, LineupShirt } from "@/components/come/sport-icons";
import { type PhotoBanner, ist } from "@/lib/home-banners";
import championsClub from "@/assets/explore/champions-club.png.asset.json";
import nzInd27 from "@/assets/home-nov27/fantasy-nz-ind-nov27.png.asset.json";
import ausEng27 from "@/assets/home-nov27/fantasy-aus-eng-nov27.png.asset.json";
import notCfc from "@/assets/home-nov27/fantasy-not-cfc.png.asset.json";
// Current original Fantasy slider (same order and files), verified by login on 26 Nov.
// Dated banners drop out when their match starts.
const REF_FANTASY: PhotoBanner[] = [
  { key: "champions-club", url: championsClub.url },
  { key: "fantasy-nz-ind-nov27", url: nzInd27.url, teams: ["NZ", "IND"], until: ist("2026-11-27T03:30:00") },
  { key: "fantasy-aus-eng-nov27", url: ausEng27.url, teams: ["AUS", "ENG"], until: ist("2026-11-27T13:45:00") },
  { key: "fantasy-not-cfc", url: notCfc.url },
];
import { publicComeFeedQuery } from '@/lib/public-come-feed.queries';
import { mergePublicComeMatches, hasFeedLineup } from '@/lib/public-come-feed';

export const Route = createFileRoute("/_authenticated/home")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Come Sports – Home" },
      { name: "description", content: "Fantasy cricket, football and kabaddi matches and top prizes." },
      { property: "og:title", content: "Come Sports – Home" },
      { property: "og:description", content: "Fantasy cricket, football and kabaddi matches and top prizes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const HOME_STRIP_KEY = "come-home-strip";
function MyMatchesStrip() {
  const uq = useQuery(userIdQuery);
  const wq = useQuery(myWinsQuery);
  const cq = useQuery(myContestsQuery);
  const fq = useQuery(liveMatchesQuery);
  const pq = useQuery(publicComeFeedQuery);
  const lineupOut = (x: Parameters<typeof hasFeedLineup>[0]) => hasFeedLineup(x, pq.data?.matches);
  const userId = uq.data ?? "";
  const credited = wq.data ?? [];
  const mine = cq.data ?? [];
  const feed = fq.data ?? [];
  // Saved history renders independently of live-score/provider availability.
  const loading = savedMatchesPending(uq.isPending, [wq.isPending, cq.isPending], [...credited, ...mine]);
  // Credited wins, saved-contest completions and the account's older completed cards (same list as My Matches).
  const active = currentContestCards(mine, feed).filter(c => c.stage !== "Completed").sort((a, b) => (a.stage === "Live" ? 0 : 1) - (b.stage === "Live" ? 0 : 1) || (a.start ?? 0) - (b.start ?? 0));
  const ownerWins = userId ? ownerHomeMatches(homeMatchCards(active, credited, mine, accountHistoryReference(userId)), userId) : [];
  const wins = userId === OWNER_RANK_REFERENCE.ownerId ? capOwnerOldWins(ownerWins) : ownerWins;
  const queryClient = useQueryClient();
  // Show the loading strip only for accounts that had My Matches last time, so empty accounts never flash a placeholder that then vanishes.
  const [expectStrip, setExpectStrip] = useState(false);
  useEffect(() => { try { setExpectStrip(window.localStorage.getItem(HOME_STRIP_KEY) === "1"); } catch { /* storage blocked */ } }, []);
  useEffect(() => { if (!loading) try { window.localStorage.setItem(HOME_STRIP_KEY, wins.length ? "1" : "0"); } catch { /* storage blocked */ } }, [loading, wins.length]);
  useEffect(() => {
    // Warm the first few visible cards so opening any of them shows entries instantly.
    wins.slice(0, 6).forEach((match) => void warmMatchContests(queryClient, megaKey(match)).catch(() => {}));
  }, [wins, queryClient]);
  if (loading && !expectStrip) return null;
  if (loading) return <section aria-busy="true" className="bg-home-body px-[18px] pb-[17.5px] pt-[6.4px]"><div className="h-6 w-32 rounded bg-home-card-line/40" /><div className="mt-[16px] flex gap-3 overflow-hidden">{[0, 1].map((i) => <div key={i} className="h-[112px] w-[71%] shrink-0 animate-pulse rounded-[10px] border border-home-card-line bg-home-card" />)}</div></section>;
  if (!wins.length) return null;
  return (
    <section className="bg-home-body px-[18px] pb-[17.5px] pt-[6.4px] font-roboto">
      <div className="flex items-center justify-between text-night-text">
        <h2 className="text-[18px] font-bold">My Matches</h2>
        <Link to="/my-matches" className="flex items-center text-[15px]">View All <ChevronRight className="ml-1 h-4 w-4" /></Link>
      </div>
      <div className="no-scrollbar mt-[16px] flex gap-3 overflow-x-auto">
        {wins.map((m) => (
          <Link key={m.id} to={matchDestination(m)} search={{ m: JSON.stringify(m), tab: "contests" }} preload="intent" className="joined-match-card grid w-[71%] shrink-0 grid-cols-[42%_minmax(0,1fr)] items-center overflow-hidden rounded-[10px] border border-home-card-line bg-home-card">
            <div className="space-y-[7px] py-3 pl-3.5 pr-3">
              {[m.a, m.b].map((t) => (
                <div key={t.code} className="flex min-w-0 items-center gap-2.5 text-[15px] text-night-text"><Flag code={t.flag} img={t.img} team={t.code} size={24} /><b className="shrink-0 font-medium">{t.code}</b></div>
              ))}
            </div>
            <div className="joined-match-timing my-[9.5px] flex flex-col justify-center border-l border-home-card-line px-2 text-center">
              <p className="text-[13px] leading-[17px] text-night-sub">{active.includes(m as typeof active[number]) ? m.time === "Live" || m.time === "In Review" ? "" : lineupOut(m) ? <span className="lineups-out-pill inline-flex items-center gap-1"><LineupShirt className="h-4 w-4" />Lineups Out</span> : m.time : m.start ? new Date(m.start).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" }) : m.day}</p>
              {active.includes(m as typeof active[number]) ? m.time === "Live" ? <p className="flex items-center justify-center gap-1.5 text-[17px] font-medium leading-6 text-brand-red"><Tv className="h-[18px] w-[18px]" strokeWidth={1.8} />LIVE</p> : m.time === "In Review" ? <p className="text-[17px] font-medium leading-6 text-brand-red">In Review</p> : <Countdown m={m} dark /> : <p className="text-[17px] font-medium leading-6 text-brand-mint">Completed</p>}
              <p className={`mt-0.5 whitespace-nowrap rounded bg-home-card-line/40 px-1.5 leading-[24px] ${m.won ? "text-[15px] font-medium text-brand-mint" : "text-[13px] text-night-sub"}`}>{m.won ? `Won ${m.won}` : m.footer}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function Home() {
  const { data: publicFeed } = useQuery(publicComeFeedQuery);
  const { data: userId = "" } = useQuery(userIdQuery);
  const [slide, setSlide] = useState(0);
  const [sport, setSport] = useState("Cricket");
  const [filter, setFilter] = useState("Recommended");
  const { data: liveData = [] } = useQuery(liveMatchesQuery);
  // Re-check banner dates every minute so a banner disappears as soon as its match starts.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 60_000); return () => clearInterval(t); }, []);
  // Only verified original artwork enters the Fantasy slider.
  const photos: PhotoBanner[] = REF_FANTASY.filter((b) => !b.until || b.until > now);
  const slides = photos.map((b) => {
    const pair = b.teams?.slice().sort().join();
    const m = pair ? liveData.find((x) => !x.footer && [x.a.code, x.b.code].sort().join() === pair) : undefined;
    const img = <img src={b.url} alt="Promotion" width={686} height={152} className="home-banner-img" decoding="async" />;
    return m ? <Link key={b.key} to="/match" search={{ m: JSON.stringify(m) }} preload="intent" className="block w-full shrink-0">{img}</Link> : <div key={b.key} className="w-full shrink-0">{img}</div>;
  });
  const count = slides.length;
  useEffect(() => {
    const t = setInterval(() => setSlide((v) => (v + 1) % Math.max(1, count)), 3500);
    return () => clearInterval(t);
  }, [count, slide]);
  const swipe = useSwipe(() => setSlide((v) => (v + 1) % Math.max(1, count)), () => setSlide((v) => (v - 1 + Math.max(1, count)) % Math.max(1, count)));
  const live = liveData.length ? liveData : null;
  // Browse lists show the good fixtures only: national sides, headline leagues, admin-promoted and joined ones.
  const { data: megas = {} } = useQuery(megaQuery);
  const { data: mine = [] } = useQuery(myContestsQuery);
  const joined = new Set(mine.map((m) => megaKey(m)));
  const base = featuredMatches(mergePublicComeMatches(ownerUpcomingMatches(live ?? recommended, userId, now), publicFeed?.matches ?? [], now, !!publicFeed?.matchesAt), { megas, joined });
  const hasReference = base.some(m => m.referenceCard);
  const list0 = publicFeed?.matchesAt ? (filter === "Starting Soon" ? [...base].sort((a, b) => (a.start ?? 0) - (b.start ?? 0)) : base).slice(0, 5) : hasReference ? base.slice(0, 5) : !live
    ? filter === "Recommended" ? recommended : filter === "Starting Soon" ? startingSoon : popular
    : filter === "Starting Soon" ? base.filter((m) => !m.footer) : filter === "Popular" ? base.slice(0, 5) : base;
  // Upcoming fixtures always show date-wise (soonest first), whatever tab is open.
  const list = list0.filter((m) => !isLiveMatch(m)).sort((a, b) => (a.start ?? 0) - (b.start ?? 0));
  const qc = useQueryClient();
  useEffect(() => { [kabaddiComing, footballComing].forEach((u) => { const i = new Image(); i.src = u; }); }, []);
  useEffect(() => {
    // Warm the first upcoming fixtures' contest and players so opening one shows them at once.
    if (!live) return;
    list.slice(0, 4).forEach((m) => {
      const id = m.providerId || m.id;
      void qc.prefetchQuery({ queryKey: ["paid-contest", megaKey(m)], queryFn: () => preparePaidContest({ data: { match: m } }), staleTime: 5 * 60_000, retry: false });
      void qc.prefetchQuery({ queryKey: ["match-squad", id], queryFn: () => getMatchSquad({ data: { id, teams: [m.a.name, m.b.name], shorts: [m.a.code, m.b.code], start: m.start ?? 0 } }) });
    });
  }, [live, qc]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="min-h-screen bg-paper pb-20">
      <TopHeader />
      <CategoryBar />
      <HomePullRefresh />

      <section className="home-banner overflow-hidden bg-home-body touch-pan-y" {...swipe}>
        <div className="home-banner-track">
          <div className="flex transition-transform duration-500" style={{ transform: `translateX(-${(slide % Math.max(1, count)) * 100}%)` }}>
            {slides}
          </div>
          {count > 1 && (
            <div className="home-banner-dots" aria-hidden>
              {slides.map((s, i) => <span key={s.key} data-active={i === slide % count || undefined} />)}
            </div>
          )}
        </div>
      </section>

      <MyMatchesStrip />

      <section className="-mt-[2.5px] font-roboto">
        <div className="home-sport-tabs" role="tablist">
          {[
            { l: "Cricket", I: CricketIcon },
            { l: "Football", I: FootballIcon },
            { l: "Kabaddi", I: KabaddiIcon },
          ].map(({ l, I }) => {
            const a = sport === l;
            return (
              <button key={l} role="tab" aria-selected={a} onClick={() => setSport(l)} className="home-sport-tab" data-active={a || undefined}>
                <span className="home-sport-tab-label">
                  <I className="home-sport-tab-icon" active={a} />
                  {l}
                </span>
              </button>
            );
          })}
        </div>

        {sport === "Cricket" && (
        <div className="home-source-filters">
          {["Recommended", "Starting Soon", "Popular"].map((f, i) => (
            <div key={f} className="home-source-filter">
              {i > 0 && <span className="home-source-filter-rule" aria-hidden />}
              <button onClick={() => setFilter(f)} data-active={filter === f || undefined}>{f}</button>
            </div>
          ))}
        </div>
        )}

        <div className="space-y-[18px] px-[18px]">
          {sport === "Cricket" ? (
            list.filter((m) => isWithin2Days(m)).map((m) => <MatchCard key={m.id + filter} m={m} />)
          ) : (
            <div className="flex flex-col items-center px-6 pt-10 text-center">
              <img
                src={sport === "Kabaddi" ? kabaddiComing : footballComing}
                alt={`${sport} coming soon`}
                width={sport === "Kabaddi" ? 600 : 640}
                height={sport === "Kabaddi" ? 430 : 480}
                className="w-full max-w-[320px]"
                fetchPriority="high"
              />
              <h3 className="mt-6 text-[26px] font-extrabold uppercase tracking-wide text-brand-red">{sport} is coming</h3>
              <p className="mt-1 text-[15px] text-ink-grey">{sport === "Kabaddi" ? "The next raid is almost here." : "The next kick is almost here."}</p>
            </div>
          )}
        </div>
        {sport === "Cricket" && (
          <Link to="/matches" preload="intent" className="mx-auto mt-6 flex h-12 w-fit items-center gap-2 rounded-lg border border-paper-line bg-paper-box px-8 text-[15px] font-bold text-ink">
            VIEW ALL MATCHES <ChevronRight className="h-5 w-5" />
          </Link>
        )}
      </section>
      <section className="mt-6 border-t-8 border-paper-seg bg-paper px-4 pb-6 pt-5 font-roboto">
        <h2 className="text-[20px] font-bold text-ink">Fantasy Help</h2>
        <div className="mt-4 space-y-2.5">
          {([{ l: "How to Play", I: Gamepad2, to: "/points", tab: "how" }, { l: "Points System", I: Database, to: "/points", tab: "cricket" }, { l: "Help and Support", I: Headset, to: "/help", tab: "how" }] as const).map(({ l, I, to, tab }) => (
            <Link key={l} to={to} search={{ tab }} preload="intent" className="flex h-14 w-full items-center gap-4 rounded-xl border border-paper-line bg-paper-box px-4 text-[17px] font-semibold text-ink">
              <I className="h-6 w-6" strokeWidth={1.6} /> {l} <ChevronRight className="ml-auto h-5 w-5" />
            </Link>
          ))}
        </div>
      </section>
      <BottomNav />
    </div>
  );
}
