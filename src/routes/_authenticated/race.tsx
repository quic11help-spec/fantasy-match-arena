import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import poolArt from "@/assets/race/pool.png.asset.json";
import rank1Art from "@/assets/race/rank1.png.asset.json";
import rank2Art from "@/assets/race/rank2.png.asset.json";
import rank3Art from "@/assets/race/rank3.png.asset.json";
import { TopHeader } from "@/components/come/TopHeader";
import { CategoryBar } from "@/components/come/CategoryBar";
import { ExploreNav } from "@/components/come/ExploreNav";
import { myWageredQuery } from "@/lib/wagered";

export const Route = createFileRoute("/_authenticated/race")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "₹30L Race – Come Sports" },
      { name: "description", content: "Daily ₹30 lakh wager race leaderboard on Come — top 5000 players share the prize pool." },
      { property: "og:title", content: "₹30L Race – Come Sports" },
      { property: "og:description", content: "Daily ₹30 lakh race leaderboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Race,
});

// Leaderboard as shown in the reference app (display-only; never credits wallets).
const BOARD: [string, number, number][] = [
  ["User178904zw", 25545505, 750000], ["nonoback", 22218270, 360000], ["LoGaN", 13475976.61, 240000],
  ["Incognito", 12273919, 180000], ["Hawker88", 10522300, 150000], ["User676579vV", 9769794, 105000],
  ["Logan", 9301479, 75000], ["User702890Co", 7106045.81, 60000], ["OM Siva Siva", 5987574.08, 45000],
  ["User132234", 2871785.6, 30000], ["Kalai", 2680610, 24000], ["User640829", 2540257.5, 21000],
  ["Annamalayar sivan", 2535027.67, 18000], ["User848304kk", 2474111.15, 15000], ["User281989sz", 2466146, 12000],
  ["User672074ux", 2202966, 10500], ["User415033", 2141300, 9600], ["User944074jn", 2026059.63, 8400], ["User631190kd", 1934659.49, 7800],
];
const inr = (n: number) => "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });

function useEndsIn() {
  const [t, setT] = useState("");
  useEffect(() => {
    const tick = () => {
      const now = new Date(); const end = new Date(now); end.setUTCHours(18, 30, 0, 0); // midnight IST
      if (end <= now) end.setUTCDate(end.getUTCDate() + 1);
      const s = Math.floor((end.getTime() - now.getTime()) / 1000);
      setT([Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((x) => String(x).padStart(2, "0")).join(" : "));
    };
    tick(); const id = setInterval(tick, 1000); return () => clearInterval(id);
  }, []);
  return t;
}

function Race() {
  const ends = useEndsIn();
  const { data: wagered = 0 } = useQuery(myWageredQuery);
  const cutoff = 42300;
  return (
    <div className="min-h-screen bg-night pb-[150px] font-roboto text-night-text">
      <TopHeader />
      <CategoryBar />
      <div className="relative isolate flex min-h-[174px] items-center justify-between gap-2 overflow-hidden px-7 py-6">
        <img src={poolArt.url} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div className="min-w-0">
          <p className="text-[20px] text-night-sub">PRIZE POOL</p>
          <p className="mt-1 text-[32px] font-bold text-brand-yellow">₹3,000,000</p>
          <p className="mt-1 text-[18px] font-semibold text-night-sub">Top 5000 players shared</p>
        </div>
        <div className="flex h-[94px] w-[94px] shrink-0 flex-col items-center justify-center rounded-full border-[5px] border-night-line border-t-brand-yellow">
          <p className="text-[13px] text-night-sub">Ends in</p>
          <p className="mt-1 text-[14px] font-semibold tabular-nums">{ends.replaceAll(" : ", ":")}</p>
        </div>
      </div>
      <div className="mx-4 grid grid-cols-3 items-end gap-2 text-center">
        {[1, 0, 2].map((i) => {
          const row = BOARD[i];
          if (!row) return null;
          const art = [rank1Art, rank2Art, rank3Art][i];
          return (
          <div key={i} className={`rounded-xl bg-night-tile p-2 ${i === 0 ? "pb-5" : ""}`}>
            <img src={art?.url} alt={`Rank ${i + 1}`} className="mx-auto h-[76px] w-[88px] object-contain" />
            <p className="mt-1 truncate text-[13px] font-semibold">{row[0]}</p>
            <p className="text-[11px] text-night-sub">{inr(row[1])}</p>
            <p className="text-[13px] font-bold text-brand-yellow">{inr(row[2])}</p>
          </div>
          );
        })}
      </div>
      <div className="m-4 rounded-xl border border-night-line">
        <div className="grid grid-cols-[44px_1fr_1fr_80px] px-3 py-2 text-[12px] text-night-sub"><span>Rank</span><span>Player</span><span>Wagered</span><span className="text-right">Prize</span></div>
        {BOARD.map(([n, w, p], i) => (
          <div key={n} className="grid grid-cols-[44px_1fr_1fr_80px] border-t border-night-line px-3 py-2 text-[13px]">
            <span className="text-night-sub">{i + 1}</span><span className="truncate">{n}</span><span>{inr(w)}</span><span className="text-right font-semibold text-brand-yellow">{inr(p)}</span>
          </div>
        ))}
      </div>
      <div className="fixed bottom-[78.409px] left-1/2 z-20 w-full max-w-[430px] -translate-x-1/2 border-t border-night-line bg-night px-4 py-2">
        <div className="grid grid-cols-3 text-center text-[13px]">
          <div><p className="font-semibold">5000th+</p><p className="text-night-sub">My Rank</p></div>
          <div><p className="font-semibold">{inr(wagered)}</p><p className="text-night-sub">My Wagered</p></div>
          <div><p className="font-semibold">₹0</p><p className="text-night-sub">My Prize</p></div>
        </div>
        <Link to="/home" className="mt-2 flex h-10 items-center justify-center rounded-lg bg-brand-yellow font-semibold text-night">Bet Now</Link>
        <p className="mt-1 text-center text-[11px] text-night-sub">Bet {inr(Math.max(0, cutoff - wagered))} more to claim a share of the prize pool!</p>
      </div>
      <ExploreNav />
    </div>
  );
}
