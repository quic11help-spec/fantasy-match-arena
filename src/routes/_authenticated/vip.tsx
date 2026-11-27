import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Crown, Check } from "lucide-react";
import { TopHeader } from "@/components/come/TopHeader";
import { CategoryBar } from "@/components/come/CategoryBar";
import { ExploreNav } from "@/components/come/ExploreNav";
import { useProfile } from "@/hooks/use-profile";
import { myWageredQuery, vipLevel } from "@/lib/wagered";

export const Route = createFileRoute("/_authenticated/vip")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "VIP Club – Come Sports" },
      { name: "description", content: "VIP levels, level-up bonus, cashback and free withdrawals on Come." },
      { property: "og:title", content: "VIP Club – Come Sports" },
      { property: "og:description", content: "VIP levels and privileges on Come." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Vip,
});

const BONUS = [0, 10, 11, 21, 31, 51, 101, 201, 301, 501, 1001, 2001, 3001, 5001, 10001, 20001];
const CASHBACK = [0, 3, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 10];
const FREE_WD = (l: number) => (l >= 11 ? 3 : l >= 6 ? 2 : 1);

function Vip() {
  const { data: me } = useProfile();
  const { data: wagered = 0 } = useQuery(myWageredQuery);
  const v = vipLevel(wagered);
  return (
    <div className="min-h-screen bg-night pb-[90px] font-roboto text-night-text">
      <TopHeader />
      <CategoryBar />
      <div className="m-4 rounded-2xl bg-night-tile p-4">
        <div className="flex items-center gap-3">
          <Crown className="h-10 w-10 text-brand-yellow" />
          <div className="min-w-0 flex-1">
            <p className="text-[17px] font-semibold">{me?.username ?? "Player"}</p>
            <p className="text-[13px] text-night-sub">VIP{v.lvl}</p>
          </div>
          <span className="text-[15px] font-semibold text-brand-yellow">{v.pct.toFixed(2)}%</span>
        </div>
        <div className="mt-3 h-2 rounded-full bg-night"><div className="h-2 rounded-full bg-brand-yellow" style={{ width: `${v.pct}%` }} /></div>
        <p className="mt-2 text-[13px] text-night-sub">{v.next ? `Bet ₹${v.need.toLocaleString("en-IN")} more to reach VIP${v.lvl + 1}` : "Highest VIP level reached"}</p>
      </div>

      <p className="px-4 text-[17px] font-semibold">VIP Privilege Details</p>
      <div className="space-y-3 p-4">
        {BONUS.slice(1).map((b, i) => {
          const l = i + 1;
          return (
            <div key={l} className={`rounded-xl border p-3 ${l === v.lvl ? "border-brand-yellow bg-night-tile" : "border-night-line"}`}>
              <div className="flex items-center justify-between">
                <span className="text-[17px] font-bold">VIP{l}</span>
                {l === v.lvl && <span className="rounded bg-brand-yellow px-2 text-[12px] font-semibold text-night">Current</span>}
              </div>
              <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[13px] text-night-sub">
                <li>Level-up Bonus <b className="text-night-text">₹{b}</b></li>
                <li>Daily Loss Cashback <b className="text-night-text">{CASHBACK[l]}%</b></li>
                <li>Weekly Bet Cashback <Check className="inline h-3.5 w-3.5 text-brand-mint" /></li>
                <li>Free Withdrawals <b className="text-night-text">{FREE_WD(l)} times</b></li>
                {l >= 2 && <li>Custom Nickname <Check className="inline h-3.5 w-3.5 text-brand-mint" /></li>}
                {l >= 9 && <li>VIP Manager 1V1 (7X24h)</li>}
                {l >= 9 && <li>Exclusive VIP Gifts</li>}
                {l >= 11 && <li>Deposit Protection</li>}
                {l >= 11 && <li>Exclusive Withdrawal</li>}
              </ul>
            </div>
          );
        })}
      </div>
      <ExploreNav />
    </div>
  );
}
