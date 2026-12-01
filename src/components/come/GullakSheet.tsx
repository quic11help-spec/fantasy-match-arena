import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { X, ChevronRight, HelpCircle, History } from "lucide-react";
import bottle from "@/assets/gullak/gullak_bottle.png.asset.json";
import coin from "@/assets/gullak/gullak_coin.png.asset.json";
import t1 from "@/assets/gullak/gullak_t1.png.asset.json";
import t2 from "@/assets/gullak/gullak_t2.png.asset.json";
import t3 from "@/assets/gullak/gullak_t3.png.asset.json";

// Copied from the original app's Gullak Cash sheet. Display only: nothing here credits the wallet.
const TASKS = [
  { title: "Invite (0 / 1)", sub: "Earn ₹10 on daily first invite", cta: "Invite", to: "/refer", img: t1.url },
  { title: "Casino & Games Betting (₹0 / ₹10)", sub: "Earn ��2 on daily Casino & Games bet", cta: "Bet", to: "/casino", img: t2.url },
  { title: "Rummy Entry", sub: "Earn ₹2 on daily first Rummy entry", cta: "Play", to: "/games", img: t3.url },
  { title: "Fantasy Entry", sub: "Earn ₹2 on daily first Fantasy entry", cta: "Join", to: "/matches", img: t3.url },
] as const;

export function GullakSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] mx-auto flex max-w-[430px] flex-col">
      <button aria-label="Close" onClick={onClose} className="h-[150px] shrink-0 bg-night/70" />
      <div className="flex-1 overflow-y-auto rounded-t-2xl bg-night px-3 pb-8 text-night-text">
        <div className="relative flex h-16 items-center justify-center">
          <button aria-label="Help" onClick={() => toast("Gullak Cash", { description: "Gullak Cash converts to cash based on your effective turnover and Gullak Rate." })} className="absolute left-2"><HelpCircle className="h-5 w-5 text-night-sub" /></button>
          <button aria-label="History" onClick={() => toast("No Gullak history yet")} className="absolute left-10"><History className="h-5 w-5 text-night-sub" /></button>
          <span className="mt-3 font-serif text-[34px] font-bold tracking-wide text-brand-yellow">GULLAK</span>
          <button aria-label="Close" onClick={onClose} className="absolute right-2"><X className="h-6 w-6 text-night-sub" /></button>
        </div>
        <div className="relative mx-auto mt-2 w-full max-w-[360px]">
          <img src={bottle.url} alt="" className="w-full" />
          <div className="absolute inset-x-0 top-[33%] text-center">
            <p className="text-[17px] font-bold text-brand-teal">Gullak Cash</p>
            <p className="text-[22px] font-bold text-brand-yellow">₹ 0.00</p>
          </div>
          <p className="absolute inset-x-0 bottom-[4%] text-center text-[14px] text-night-text">Cash : ₹ 0</p>
        </div>
        <button onClick={() => toast("Nothing to claim yet")} className="mx-auto mt-3 block h-11 w-[80%] rounded-lg bg-brand-green text-[15px] font-semibold">Claim</button>
        <p className="mt-2 text-center text-[12px] text-night-sub">Total Claimed: <span className="text-brand-yellow">₹0</span></p>
        <Link to="/vip" onClick={onClose} className="mt-4 flex items-center gap-3 rounded-xl border border-night-line bg-night-tile/80 p-3">
          <span className="flex shrink-0 flex-col items-center"><span className="flex items-center gap-1 text-[13px] font-bold"><img src={coin.url} alt="" className="h-5 w-5" />0.02%</span><span className="text-[10px] text-night-sub">Gullak Rate</span></span>
          <span className="text-[11px] leading-snug text-night-sub">Gullak Cash converts to cash based on your effective turnover and Gullak Rate. Upgrade your VIP level to reach 0.05%</span>
          <ChevronRight className="h-4 w-4 shrink-0 text-night-sub" />
        </Link>
        <p className="mt-6 text-center text-[16px] font-semibold">✦ Get Gullak Cash ✦</p>
        <div className="mt-3 space-y-3">
          {TASKS.map((t) => (
            <div key={t.title} className="flex items-center gap-3 rounded-xl bg-night-tile/90 p-3">
              <img src={t.img} alt="" className="h-10 w-12 object-contain" />
              <div className="min-w-0 flex-1"><p className="text-[14px] font-semibold">{t.title}</p><p className="text-[12px] text-night-sub">{t.sub}</p></div>
              <Link to={t.to} onClick={onClose} className="flex h-10 w-24 items-center justify-center rounded-lg bg-brand-teal text-[14px] font-semibold">{t.cta}</Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
