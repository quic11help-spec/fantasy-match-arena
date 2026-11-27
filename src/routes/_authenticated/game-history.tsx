import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { History } from "lucide-react";
import { TopHeader } from "@/components/come/TopHeader";
import { CategoryBar } from "@/components/come/CategoryBar";

export const Route = createFileRoute("/_authenticated/game-history")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Game History – Come Sports" },
      { name: "description", content: "See your Come Sports game history: bets, times and winnings." },
      { property: "og:title", content: "Game History – Come Sports" },
      { property: "og:description", content: "Your bets and winnings history." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: GameHistory,
});

const TABS = ["Casino", "Fantasy", "Games", "Sports"] as const;

function GameHistory() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Casino");
  return (
    <div className="min-h-screen bg-night pb-10 font-mont text-night-text">
      <TopHeader />
      <CategoryBar />
      <div className="px-3 pt-5">
        <div className="flex h-16 items-center gap-3 rounded-2xl bg-night-tile px-4"><History className="h-6 w-6 text-night-sub" /><span className="text-[17px]">Game History</span></div>
        <div className="mt-3 grid grid-cols-4">
          {TABS.map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`relative h-12 text-[17px] font-semibold ${tab === t ? "text-brand-teal" : "text-night-sub"}`}>
              {t}{tab === t && <span className="absolute bottom-1 left-1/2 h-0.5 w-6 -translate-x-1/2 rounded bg-brand-teal" />}
            </button>
          ))}
        </div>
        <div className="mt-2 rounded-2xl bg-night-tile px-4">
          <div className="grid h-14 grid-cols-[1fr_1.2fr_0.8fr_1fr] items-center border-b border-night-line text-[15px] text-night-sub">
            <span>Game</span><span>Time</span><span>Bet</span><span className="text-right">Winnings</span>
          </div>
          <p className="py-16 text-center text-[14px] text-night-sub">No records yet</p>
        </div>
      </div>
    </div>
  );
}
