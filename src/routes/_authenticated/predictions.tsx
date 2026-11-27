import { TrendingFlame } from "@/components/come/sport-icons";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { HelpCircle, LayoutGrid, Lock, ChevronRight, Share2 } from "lucide-react";
import { TopHeader } from "@/components/come/TopHeader";
import { CategoryBar } from "@/components/come/CategoryBar";
import { BottomNav } from "@/components/come/BottomNav";
import { useQuery } from "@tanstack/react-query";
import { PredictionSheet } from "@/components/come/PredictionSheet";
import { marketsQuery, myBetsQuery, lockLabel, marketsForCategory, type Market } from "@/lib/predictions";
import { isMarketOpen, marketOptions, optionLabel } from '@/lib/predictions';
import { PredictionIcon } from '@/components/come/PredictionIcon';
import { CricketIcon, FootballIcon } from '@/components/come/sport-icons';
import { Button } from '@/components/ui/button';

export const Route = createFileRoute("/_authenticated/predictions")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Predictions – Come Sports" },
      { name: "description", content: "Trending and cricket match predictions on Come Sports." },
      { property: "og:title", content: "Predictions – Come Sports" },
      { property: "og:description", content: "Trending and cricket match predictions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Predictions,
});

function Predictions() {
  const [tab, setTab] = useState<"trending" | "cricket" | "football" | "all">("trending");
  const { data: markets = [] } = useQuery(marketsQuery);
  const { data: bets = [] } = useQuery(myBetsQuery);
  const [pick, setPick] = useState<{ m: Market; side: string } | null>(null);
  const qs = marketsForCategory(markets, tab).map((m) => ({ m, lock: lockLabel(m.lock_at), q: m.question }));
  const tabs = [
    { id: "trending", label: "Trending", Icon: TrendingFlame, locked: false },
    { id: "football", label: "Football", Icon: FootballIcon, locked: false },
    { id: "cricket", label: "Cricket", Icon: CricketIcon, locked: false },
    { id: "all", label: "All", Icon: LayoutGrid, locked: false },
  ] as const;

  return (
    <div className="min-h-screen bg-paper pb-24 font-roboto text-ink-body">
      <TopHeader />
      <CategoryBar />
      <div className="flex items-center justify-between bg-night px-4 py-3 font-mont">
        <span className="text-[22px] font-bold text-night-text">Predictions</span>
        <div className="flex items-center gap-3">
          <button onClick={() => toast("How to predict", { description: "Pick YES or NO, enter an amount (₹10 – ₹1,00,000). If your answer is right you win amount × odds." })} aria-label="Help"><HelpCircle className="h-7 w-7 text-night-text" /></button>
          <span className="flex h-8 items-center rounded-full border border-night-line text-[15px] text-night-text">
            <span className="px-2.5">₹</span><span className="rounded-full bg-night-tile px-2.5 py-1">%</span>
          </span>
        </div>
      </div>

      <div className="flex justify-between border-b border-paper-line px-4">
        {tabs.map(({ id, label, Icon, locked }) => {
          const active = tab === id;
          return (
            <Button variant="ghost"
              key={id}
              onClick={() => setTab(id)}
              className={`relative flex h-12 items-center gap-1.5 text-[16px] font-semibold ${active ? "text-brand-red" : locked ? "text-ink-light" : "text-ink"}`}
            >
              <Icon className="h-5 w-5" /> {label}
              {locked && <Lock className="h-3.5 w-3.5" />}
              {active && <span className="absolute inset-x-0 bottom-0 h-[3px] rounded-full bg-brand-red" />}
            </Button>
          );
        })}
      </div>

      <div className="prediction-markets">
        {qs.length > 0 || tab !== "football"
          ? <>{bets.length > 0 && tab !== "football" && (
              <div className="rounded-xl border border-paper-line p-3">
                <p className="text-[16px] font-semibold text-ink">My Predictions</p>
                {bets.slice(0, 10).map((b) => (
                  <div key={b.id} className="mt-2 flex items-center gap-2 border-t border-paper-line pt-2 text-[13px]">
                    <span className="min-w-0 flex-1 truncate">{markets.find((m) => m.id === b.market_id)?.question ?? "Prediction"}</span>
                    {(b.side === "yes" || b.side === "no") && <PredictionIcon side={b.side} />}<b className="text-prediction-label">{optionLabel(markets.find((m) => m.id === b.market_id), b.side)}</b>
                    <span>₹{b.amount}</span>
                    <span className={b.status === "won" ? "font-bold text-brand-green" : b.status === "lost" ? "text-ink-light" : "text-ink-grey"}>
                      {b.status === "won" ? `Won ₹${b.payout}` : b.status === "lost" ? "Lost" : `${b.odds}x`}
                    </span>
                  </div>
                ))}
              </div>
            )}
            {qs.map(({ m, lock, q }) => {
              const closed = !isMarketOpen(m);
              return (
              <div key={m.id} className="prediction-market-card">
                <div className="prediction-market-heading">
                  <span className="flex items-center gap-2 text-[17px] text-ink"><span className="grid h-5 w-5 place-items-center rounded-full bg-paper-box text-ink-grey"><TrendingFlame /></span> {m.tour || "Trending"}</span>
                  <span className="flex items-center text-[13px]">{m.status === "settled" ? `Result: ${optionLabel(m, m.result ?? "")}` : closed ? "Market Closed" : `Lock Time: ${lock}`} <ChevronRight className="h-4 w-4" /></span>
                </div>
                <div className="prediction-market-content">
                  <div className="prediction-market-question"><span>{q}</span><Share2 className="h-4 w-4 shrink-0" /></div>
                  <div className="prediction-market-rows">
                  {marketOptions(m).map(({ key: k, short, odds, pct, logo }) => {
                    return (
                      <div key={k} className="prediction-market-row">
                        {logo ? <img src={logo} alt="" className="h-[22px] w-[22px] object-contain" /> : (k === "yes" || k === "no") && <PredictionIcon side={k} />}
                        <span className="prediction-market-label">{short}</span>
                        <span className="prediction-market-percent">{pct}%</span>
                        <Button variant="outline" disabled={closed} onClick={() => setPick({ m, side: k })} className={`prediction-market-odds flex items-center justify-center gap-1 border disabled:opacity-100 ${closed ? "border-paper-line bg-prediction-disabled text-ink-light" : "border-prediction-edge bg-prediction-pick text-prediction-pick-text hover:bg-prediction-pick hover:text-prediction-pick-text"}`}>
                          {closed ? <><Lock className="h-3.5 w-3.5" /> {m.status === "settled" ? "SETTLED" : "PENDING"}</> : `${odds}x`}
                        </Button>
                      </div>
                    );
                  })}
                  </div>
                </div>
              </div>
            );})}</>
          : tab === "football" ? (
            <p className="py-16 text-center text-[15px] text-ink-grey">No football predictions right now</p>
          ) : null}
      </div>
      {pick && <PredictionSheet market={pick.m} side={pick.side} onClose={() => setPick(null)} />}
      <BottomNav />
    </div>
  );
}
