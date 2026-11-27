import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { ChevronRight, Copy, Mail, HelpCircle, Trophy } from "lucide-react";
import { TopHeader } from "@/components/come/TopHeader";
import { CategoryBar } from "@/components/come/CategoryBar";
import { BottomNav } from "@/components/come/BottomNav";
import { useProfile } from "@/hooks/use-profile";

export const Route = createFileRoute("/_authenticated/rewards")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Rewards – Come Sports" },
      { name: "description", content: "Champions Club, skill score, fantasy coins and your rewards on Come Sports." },
      { property: "og:title", content: "Rewards – Come Sports" },
      { property: "og:description", content: "Champions Club, skill score, fantasy coins and rewards." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Rewards,
});

const COINS = 0;
const TARGET = 65;
const SKILL = "000";

function Rewards() {
  const { data: me } = useProfile();
  return (
    <div className="min-h-screen bg-paper-seg pb-24 font-roboto text-ink-body">
      <TopHeader />
      <CategoryBar />
      <div className="flex items-center justify-between bg-night px-4 py-3 font-mont">
        <span className="text-[22px] font-bold text-night-text">Rewards</span>
        <button onClick={() => toast("No new messages")} aria-label="Messages"><Mail className="h-6 w-6 text-night-text" /></button>
      </div>

      <section className="relative overflow-hidden bg-paper px-4 py-5">
        <Trophy className="absolute right-6 top-3 h-20 w-20 text-brand-red/10" />
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-end justify-center overflow-hidden rounded-full bg-paper-box">
            <span className="h-10 w-12 rounded-t-full bg-ink-light" />
          </div>
          <div>
            <button
              onClick={() => { navigator.clipboard?.writeText(String(me?.shortId ?? "")); toast.success("ID copied"); }}
              className="flex items-center gap-2 text-[20px] font-semibold text-ink"
            >{me?.username ?? ""} ({me?.shortId ?? "—"}) <Copy className="h-4 w-4" /></button>
            <Link to="/account" className="mt-1 flex items-center text-[16px] text-brand-red">View Profile <ChevronRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>

      <section className="mt-2 bg-paper px-4 py-5">
        <h2 className="text-[20px] font-bold text-ink">Champions Club</h2>
        <button onClick={() => toast("Champions Club", { description: "Play contests to earn coins. Reach the coin target to unlock Challenger L1 and its ₹50 reward." })} className="mt-4 w-full rounded-xl border border-paper-line p-4 text-left">
          <div className="flex gap-4">
            <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-lg bg-ink-grey/70 font-mont text-night-text">
              <span className="text-[9px] tracking-wider">NO LEVEL</span>
              <span className="text-[30px] font-bold leading-none">0</span>
            </div>
            <div>
              <p className="flex items-center text-[18px] font-semibold text-ink-grey">No Level <ChevronRight className="h-5 w-5" /></p>
              <p className="mt-1 text-[14px] leading-snug">
                Earn <span className="font-bold text-brand-orange">{TARGET - COINS}</span> coins to reach <span className="font-bold text-brand-red">Challenger L1!</span>
              </p>
              <p className="text-[14px] font-bold text-brand-green">Worth ₹50!</p>
            </div>
          </div>
          <div className="mt-3 border-t border-dashed border-paper-line pt-3">
            <div className="flex justify-between text-[13px]">
              <span><span className="text-brand-orange">•</span> Level 1 Challenger Unlock ({TARGET} Coins Target)</span>
              <span><b className="text-brand-orange">{COINS}</b> / {TARGET}</span>
            </div>
            <div className="mt-2 h-1.5 rounded-full bg-paper-box">
              <div className="h-1.5 rounded-full bg-brand-orange" style={{ width: `${(COINS / TARGET) * 100}%` }} />
            </div>
          </div>
        </button>
      </section>

      <section className="mt-2 bg-paper px-4 py-5">
        <h2 className="text-[20px] font-bold text-ink">Your Skill Score</h2>
        <button onClick={() => toast("Skill Score", { description: "Calculated from your contest results: higher ranks and more winning teams raise your score." })} className="mt-4 flex w-full items-center gap-4 rounded-xl border border-paper-line bg-paper-box p-3">
          <div className="flex gap-1 rounded-lg border-2 border-brand-red bg-night p-1">
            {SKILL.split("").map((d, i) => (
              <span key={i} className="flex h-14 w-10 items-center justify-center rounded bg-night-deep font-mono text-[34px] font-bold text-night-text">{d}</span>
            ))}
          </div>
          <span className="flex items-center text-[16px] font-medium text-brand-red">How is it calculated? <ChevronRight className="h-5 w-5" /></span>
        </button>
      </section>

      <section className="mt-2 bg-paper px-4 py-5">
        <h2 className="flex items-center gap-2 text-[20px] font-bold text-ink">Fantasy Coins <HelpCircle className="h-5 w-5" /></h2>
        <p className="text-[14px] text-ink-grey">Use for entry fee discounts</p>
        <button onClick={() => toast("Fantasy Coins", { description: "Coins are earned by joining contests and are used for entry fee discounts." })} className="mt-4 flex w-full items-center gap-4 rounded-xl bg-gradient-to-r from-brand-orange/25 to-brand-yellow/15 p-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-full border-[3px] border-brand-orange bg-gradient-to-br from-brand-yellow to-brand-yellow-dark font-mont text-[28px] font-black italic text-brand-red shadow-[inset_0_0_0_3px_var(--brand-yellow)]">C</span>
          <div className="text-left">
            <p className="text-[16px] font-medium text-brand-yellow-dark">Fantasy Coins Balance</p>
            <p className="text-[24px] font-bold text-brand-yellow-dark">{COINS}</p>
          </div>
          <span className="ml-auto flex items-center text-[15px] text-brand-yellow-dark">View Detail <ChevronRight className="h-4 w-4" /></span>
        </button>
      </section>

      <section className="mt-2 bg-paper px-4 py-5">
        <div className="flex items-center justify-between">
          <h2 className="text-[20px] font-bold text-ink">My Rewards</h2>
          <button onClick={() => toast("No rewards yet")} className="flex items-center text-[15px]">View More <ChevronRight className="h-4 w-4" /></button>
        </div>
        <p className="text-[14px] text-ink-grey">Use for entry fee discounts</p>
        <p className="py-8 text-center text-[14px] text-ink-grey">No rewards yet</p>
      </section>

      <BottomNav />
    </div>
  );
}
