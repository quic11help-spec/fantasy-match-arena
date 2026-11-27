import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { myContestsQuery, currentContestCards } from "@/lib/my-contests";
import { liveMatchesQuery } from "@/lib/match-queries";
import { Hexagon, Trophy } from "lucide-react";
import emptyAsset from "@/assets/my-matches-empty.png.asset.json";
const empty = emptyAsset.url;
import { TopHeader } from "@/components/come/TopHeader";
import { CategoryBar } from "@/components/come/CategoryBar";
import { BottomNav } from "@/components/come/BottomNav";
import { MatchCard } from "@/components/come/MatchCard";
import { byRecent, recentCompleted } from "@/lib/come-data";
import { useQuery } from "@tanstack/react-query";
import { myWinsQuery } from "@/lib/my-wins";
import { Button } from "@/components/ui/button";
import { accountHistoryReference } from "@/lib/account-history-reference";
import { userIdQuery } from "@/lib/auth-queries";
import { publicComeFeedQuery } from "@/lib/public-come-feed.queries";
import { hasFeedLineup } from "@/lib/public-come-feed";
import { MSW_NOV6_REFERENCE } from "@/lib/msw-nov6-reference";
import { savedMatchesPending, withoutCompletedDuplicates } from '@/lib/home-match-cards';

export const Route = createFileRoute("/_authenticated/my-matches")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "My Matches – Come Sports" },
      { name: "description", content: "Your upcoming, live and completed fantasy matches." },
      { property: "og:title", content: "My Matches – Come Sports" },
      { property: "og:description", content: "Your upcoming, live and completed fantasy matches." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MyMatches,
});

function MyMatches() {
  const [tab, setTab] = useState("Fantasy");
  const [seg, setSeg] = useState("Upcoming");
  // Placeholder cards only for accounts that had matches last time (shared flag with Home), so empty accounts never flash cards that vanish.
  const [expectCards, setExpectCards] = useState(false);
  useEffect(() => { try { setExpectCards(window.localStorage.getItem("come-home-strip") === "1"); } catch { /* storage blocked */ } }, []);
  const [filter, setFilter] = useState("All");
  const cq = useQuery(myContestsQuery);
  const fq = useQuery(liveMatchesQuery);
  const pq = useQuery(publicComeFeedQuery);
  const mine = cq.data ?? [];
  const liveMatches = fq.data ?? [];
  const current = currentContestCards(mine, liveMatches);
  const wq = useQuery(myWinsQuery);
  const wins = wq.data ?? [];
  const uq = useQuery(userIdQuery);
  const loading = savedMatchesPending(uq.isPending, [cq.isPending, wq.isPending], [...wins, ...mine]);
  const history = accountHistoryReference(uq.data);
  // Only matches the user actually joined: credited wins plus saved contest teams.
  const same = (a: { a: { code: string }; b: { code: string }; day: string }, b: typeof a) => [a.a.code, a.b.code].sort().join() + a.day === [b.a.code, b.b.code].sort().join() + b.day;
  const list = seg === "Completed"
    ? [...wins, ...mine.filter((c) => c.stage === "Completed" && !wins.some((w) => same(w, c)))]
    : withoutCompletedDuplicates(current.filter((c) => c.stage === seg), [...wins, ...mine.filter(c => c.stage === 'Completed')]);
  const requestedHistory = uq.data === MSW_NOV6_REFERENCE.viewerId
    ? list.filter(m => m.matchKey === 'account-msw-ssw-2026-11-06') : [];
  const recent = recentCompleted(list);
  const shown = (seg === "Completed" ? [...recent, ...requestedHistory.filter(m => !recent.some(r => r.id === m.id)), ...history] : list).filter((m) => seg !== "Completed" || filter === "All" || !!m.won).sort(byRecent);
  return (
    <div className="my-matches-reference min-h-screen bg-paper pb-24 font-roboto">
      <TopHeader reference />
      <CategoryBar />
      <h1 className="my-matches-heading bg-night px-4 text-[18px] font-bold text-night-text">My Matches</h1>

      <div className="my-matches-tabs grid grid-cols-2 border-b border-paper-line">
        {[
          { l: "Fantasy", I: Trophy },
          { l: "Predictions", I: Hexagon },
        ].map(({ l, I }) => (
          <Button variant="ghost" aria-selected={tab === l} key={l} onClick={() => setTab(l)} className={`mx-4 flex items-center justify-center gap-2 rounded-none border-b-[3px] text-[15px] font-bold ${tab === l ? "border-brand-red text-brand-red" : "border-transparent text-ink"}`}>
            <I className="h-5 w-5" /> {l}
          </Button>
        ))}
      </div>

      <div className="my-matches-filters flex gap-3 px-4 py-3">
        <div className="grid flex-1 grid-cols-3 rounded-[10px] bg-paper-seg p-1">
          {["Upcoming", "Live", "Completed"].map((s) => (
            <Button variant="ghost" aria-selected={seg === s} key={s} onClick={() => setSeg(s)} className={`h-[26px] rounded-md px-1 text-[12px] font-bold ${seg === s ? "bg-paper text-brand-red shadow" : "text-ink-body"}`}>
              {s}
            </Button>
          ))}
        </div>
        <select aria-label="Filter completed matches" value={filter} onChange={(e) => setFilter(e.target.value)} className="w-[59px] rounded-md border border-paper-line bg-paper-seg px-2 text-[12px] font-bold text-ink"><option>All</option><option>Won</option></select>
      </div>

      {tab === "Fantasy" && loading && !expectCards ? (
        <div aria-busy="true" className="h-[150px]" />
      ) : tab === "Fantasy" && loading ? (
        <div aria-busy="true" className="space-y-3 px-4">{[0, 1, 2].map((i) => <div key={i} className="h-[150px] animate-pulse rounded-xl border border-paper-line bg-paper-seg" />)}</div>
      ) : tab === "Fantasy" && shown.length ? (
        <div className="my-matches-list space-y-4 px-4">
          {shown.map((m) => <MatchCard key={m.id} m={{ ...m, status: m.id.startsWith("account-history-") || m.time === "Completed" ? m.status : undefined, lineup: seg === "Upcoming" && hasFeedLineup(m, pq.data?.matches) }} />)}
        </div>
      ) : (
        <div className="flex flex-col items-center px-8 pt-[150px] text-center">
          <img src={empty} alt="Sports gear" width={400} height={400} loading="lazy" className="w-[200px]" />
          <p className="mt-4 text-[14px] text-ink-body">Ready to Play? Join a match now.</p>
          <Link to="/home" className="mt-4 rounded-md border border-paper-line bg-paper-box px-8 py-3 text-[14px] font-bold uppercase text-ink">
            View Upcoming Matches
          </Link>
        </div>
      )}
      <BottomNav />
    </div>
  );
}
