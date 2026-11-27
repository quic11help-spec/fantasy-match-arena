import { createFileRoute } from "@tanstack/react-router";
import { ExploreNav } from "@/components/come/ExploreNav";
import { TopHeader } from "@/components/come/TopHeader";
import { CategoryBar } from "@/components/come/CategoryBar";
import { soon } from "@/components/come/GameGrid";
import { useProfile, money } from "@/hooks/use-profile";
import { UserRound } from "lucide-react";
import head from "@/assets/games/sp-head.webp.asset.json";
import { useQuery } from "@tanstack/react-query";
import { liveMatchesQuery } from "@/lib/match-queries";
import { featuredMatches } from "@/lib/featured-matches";
import { Flag } from "@/components/come/Flag";
import type { Match } from "@/components/come/MatchCard";
import { ChevronDown, ChevronRight, TrendingUp } from "lucide-react";
import { sportsGroups, sportsWhen } from "@/lib/sports-list";

export const Route = createFileRoute("/_authenticated/sports")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Come – Sports" },
      { name: "description", content: "Today's cricket matches and match winner markets on Come." },
      { property: "og:title", content: "Come – Sports" },
      { property: "og:description", content: "Today's cricket matches on Come." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Sports,
});

function SportsList() {
  const { data = [], isLoading } = useQuery(liveMatchesQuery);
  const now = Date.now();
  const groups = sportsGroups(featuredMatches(data), now);
  if (!groups.length) return <p className="bg-paper-box py-16 text-center font-sans text-[15px] text-ink-grey">{isLoading ? "Loading matches…" : "No matches right now."}</p>;
  return (
    <div className="space-y-2 bg-paper-box px-1 pb-3 pt-2 font-sans">
      {groups.map(([league, list]) => (
        <section key={league} className="space-y-1">
          <div className="flex items-center justify-between rounded-xl bg-paper px-4 py-3.5 text-[17px] font-medium text-ink"><span className="truncate">{league}</span><ChevronDown className="h-5 w-5 shrink-0 text-ink-body" /></div>
          {list.map((m) => <SportsRow key={m.id} m={m} now={now} />)}
        </section>
      ))}
    </div>
  );
}

function SportsRow({ m, now }: { m: Match; now: number }) {
  const w = sportsWhen(m, now);
  return (
    <button onClick={soon} className="block w-full rounded-xl bg-paper px-4 py-3 text-left">
      <div className="flex items-center gap-2 text-[14px] text-ink">
        <span>{w.label}</span>{w.hint && <span className="italic text-brand-orange">· {w.hint}</span>}
        <span className="ml-auto flex h-6 w-6 items-center justify-center rounded-md bg-brand-orange"><TrendingUp className="h-4 w-4 text-night-text" /></span>
        {w.live && <span className="rounded-full bg-brand-orange/15 px-2 py-0.5 text-[12px] font-bold text-brand-orange">IN-PLAY</span>}
      </div>
      <div className="mt-1 flex items-center justify-between text-[13px] text-ink-grey"><span>Match Winner</span><ChevronRight className="h-4 w-4" /></div>
      {[{ t: m.a, s: m.score?.a }, { t: m.b, s: m.score?.b }].map(({ t, s }) => (
        <div key={t.code} className="mt-2 flex items-center gap-2.5 text-[15px] text-ink">
          <Flag code={t.flag} img={t.img} team={t.code} size={22} />
          <span className="min-w-0 flex-1 truncate">{t.name}</span>
          {s && <span className="shrink-0 text-[14px] font-medium text-brand-red">{s}</span>}
        </div>
      ))}
    </button>
  );
}

function Sports() {
  const { data: me } = useProfile();
  return (
    <div className="min-h-screen bg-night pb-[90px]">
      <TopHeader />
      <ExploreNav />
      <CategoryBar />
      <div className="flex items-center justify-end gap-2 bg-night-deep px-2 py-1.5 font-sans text-night-text">
        <div className="text-right leading-tight"><p className="text-[13px]">Balance</p><p className="balance-amount">{me ? money(me.balance) : "—"}</p></div>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-night-sub"><UserRound className="h-6 w-6 text-night-text" /></span>
      </div>
      <img src={head.url} alt="Sports" width={924} height={318} className="block w-full cursor-pointer" onClick={soon} />
      <SportsList />
    </div>
  );
}
