import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";
import { myWageredQuery, vipLevel } from "@/lib/wagered";
import { ChevronRight, ChevronLeft, Copy, Gift, PiggyBank, Receipt, Gamepad2, IdCard, Settings, Headset, LogOut, Users, Shield, Globe, RefreshCw, Music, Volume2 } from "lucide-react";
import { Flag } from "./Flag";
import { InstallRow } from "./InstallApp";
import { WithdrawalInbox } from "./WithdrawalNotifications";
import { GullakSheet } from "./GullakSheet";
import freeroll from "@/assets/promos/rummy_freeroll.png.asset.json";

// Platform announcements copied from the original app's Notifications > Platform tab.
const RUMMY_TOUR = "🎟️ Entry Fee: ₹0\n🏆 Total Prize Pool: ₹20,000\n🥇 Champion Reward: ₹2,000\n⏰ Time: 12:30–13:00\n🌟 Freshly launched — grab your free seat at the all-new noon battle!";
const PLATFORM = [
  { id: "p3", title: "���� NEW FREE RUMMY TOURNAMENT JUST DROPPED!", at: "05/11 07:00", body: RUMMY_TOUR, cta: "JOIN NOW", game: "rummyTour", img: null },
  { id: "p2", title: "🆕 NEW FREE RUMMY TOURNAMENT JUST DROPPED!", at: "28/10 07:00", body: RUMMY_TOUR, cta: "JOIN NOW", game: "rummyTour", img: null },
  { id: "p1", title: "🎁 Free for New Rummy Players: Win ₹50", at: "22/10 07:30", body: "🎟️ Entry Fee: FREE\n🏆 Win up to ₹50\n⏰ Time: 13:00–13:30 & 19:00–20:00\n✅ No deposit needed\nJoin free, play smart, and take your shot at a cash win today!", cta: "PLAY NOW", game: "rummy", img: freeroll.url },
] as const;

function PlatformCard({ n, onClose }: { n: (typeof PLATFORM)[number]; onClose: () => void }) {
  const [all, setAll] = useState(false);
  return (
    <div className="rounded-xl bg-night-tile p-3.5">
      <p className="text-[14px] font-semibold text-night-text">{n.title}</p>
      <p className="mt-1.5 text-[12px] text-night-sub">{n.at}</p>
      {n.img && <img src={n.img} alt="" loading="lazy" className="mt-3 w-full rounded-lg" />}
      <p className={`mt-2 whitespace-pre-line text-[12px] leading-[1.45] text-night-sub ${all ? "" : "line-clamp-3"}`}>{n.body}</p>
      <button onClick={() => setAll(!all)} className="mx-auto mt-1 flex items-center gap-1 text-[12px] text-night-text">
        {all ? "Hide" : "Show All"} <ChevronRight className={`h-3 w-3 ${all ? "-rotate-90" : "rotate-90"}`} />
      </button>
      <div className="mt-3 border-t border-night-line pt-3">
        <Link to="/games/play/$game" params={{ game: n.game }} onClick={onClose} className="inline-flex items-center gap-1 text-[13px] font-semibold text-brand-teal">
          {n.cta} <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}

type Me = { username: string; shortId: number; isAdmin: boolean } | null | undefined;


export function ProfileDrawer({ open, onClose, me, onLogout }: { open: boolean; onClose: () => void; me: Me; onLogout: () => void }) {
  const [settings, setSettings] = useState(false);
  const [gullak, setGullak] = useState(false);
  const { data: wagered = 0 } = useQuery({ ...myWageredQuery, enabled: open });
  const vip = vipLevel(wagered);
  if (!open) return null;
  const links = [
    { icon: Gift, label: "Rewards Centre", to: "/rewards" },
    { icon: Gamepad2, label: "Game History", to: "/game-history" },
    { icon: IdCard, label: "Account", to: "/account" },
  ] as const;
  return (
    <div className="fixed inset-0 z-50 mx-auto flex max-w-[430px] font-mont">
      <button aria-label="Close menu" onClick={onClose} className="relative w-[24%] bg-night/70">
        <span className="absolute right-0 top-1/2 flex h-16 w-7 -translate-y-1/2 items-center justify-center rounded-l-xl bg-sheet text-night-text">
          <ChevronLeft className="h-5 w-5 rotate-180" />
        </span>
      </button>
      <GullakSheet open={gullak} onClose={() => setGullak(false)} />
      <aside className="flex-1 overflow-y-auto bg-sheet px-5 pb-8 pt-6 text-night-text">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-night-tile">
            <span className="flex h-10 w-10 items-end justify-center rounded-full bg-brand-teal pb-2">
              <span className="h-2 w-4 rounded-b-full border-x-2 border-b-2 border-night-text" />
            </span>
          </div>
          <div className="min-w-0">
            <button
              onClick={() => { navigator.clipboard?.writeText(String(me?.shortId ?? "")); toast.success("ID copied"); }}
              className="flex items-center gap-2 text-[14px] text-night-sub"
            >ID:{me?.shortId ?? "—"} <Copy className="h-4 w-4" /></button>
            <p className="break-all text-[18px] font-semibold">{me?.username ?? ""}</p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <Link to="/vip" onClick={onClose} className="relative rounded-xl bg-brand-green/25 p-3 text-left">
            <p className="pr-4 text-[14px] leading-tight">Betting VIP Club</p>
            <div className="mt-3 h-1 rounded-full bg-night-deep"><div className="h-1 rounded-full bg-brand-green" style={{ width: `${vip.pct}%` }} /></div>
            <div className="mt-1.5 flex justify-between text-[11px] text-night-sub"><span>VIP{vip.lvl}</span><span>VIP{vip.lvl + 1}</span></div>
          </Link>
          <Link to="/rewards" onClick={onClose} className="relative rounded-xl bg-brand-green/25 p-3 text-left">
            <p className="pr-4 text-[14px] leading-tight">Champion Club</p>
            <div className="mt-3 h-1 rounded-full bg-night-deep"><div className="h-1 w-0 rounded-full bg-brand-green" /></div>
            <div className="mt-1.5 flex justify-between text-[11px] text-night-sub"><span>Start</span><span>Challenger L1</span></div>
          </Link>
        </div>

        <div className="my-4 h-px bg-night-line" />
        {me?.isAdmin && (
          <Link to="/admin" className="flex h-12 items-center gap-4 text-[16px]"><Shield className="h-6 w-6 text-brand-yellow" /> Admin Panel <ChevronRight className="ml-auto h-5 w-5 text-night-sub" /></Link>
        )}
        <Link to="/refer" onClick={onClose} className="flex h-12 items-center gap-4 text-[16px]"><Users className="h-6 w-6 text-brand-yellow" /> Refer & Earn <ChevronRight className="ml-auto h-5 w-5 text-night-sub" /></Link>
        <Link to="/support" onClick={onClose} className="flex h-12 items-center gap-4 text-[16px]"><Headset className="h-6 w-6 text-brand-yellow" /> Contact CS <ChevronRight className="ml-auto h-5 w-5 text-night-sub" /></Link>
        <Link to="/transactions" onClick={onClose} className="flex h-12 items-center gap-4 text-[16px]"><Receipt className="h-6 w-6 text-brand-yellow" /> Transactions <ChevronRight className="ml-auto h-5 w-5 text-night-sub" /></Link>
        <button onClick={() => setGullak(true)} className="flex h-12 w-full items-center gap-4 text-[16px]">
          <PiggyBank className="h-6 w-6 text-brand-yellow" /> Gullak Cash
          <ChevronRight className="ml-auto h-5 w-5 text-night-sub" />
        </button>
        {links.map(({ icon: I, label, to }) => (
          <Link key={label} to={to} onClick={onClose} className="flex h-12 w-full items-center gap-4 text-[16px]">
            <I className="h-6 w-6 text-brand-yellow" /> {label}
            <ChevronRight className="ml-auto h-5 w-5 text-night-sub" />
          </Link>
        ))}
        <InstallRow />
        <button onClick={() => setSettings(true)} className="flex h-12 w-full items-center gap-4 text-[16px]">
          <Settings className="h-6 w-6 text-brand-green" /> Settings
          <span className="ml-auto flex items-center gap-1.5 text-[14px]"><Flag code="ENG" size={18} /> English</span>
        </button>
        <button onClick={onLogout} className="flex h-12 w-full items-center gap-4 text-[16px]">
          <LogOut className="h-6 w-6 text-brand-teal" /> Logout <ChevronRight className="ml-auto h-5 w-5 text-night-sub" />
        </button>
      </aside>
      {settings && <SettingsSheet onClose={() => setSettings(false)} />}
    </div>
  );
}

function Toggle({ k }: { k: string }) {
  const [on, setOn] = useState(true);
  useEffect(() => { setOn(localStorage.getItem(k) !== "0"); }, [k]);
  return (
    <button aria-label="Toggle" onClick={() => { const v = !on; setOn(v); localStorage.setItem(k, v ? "1" : "0"); }} className={`ml-auto h-7 w-12 rounded-full p-0.5 ${on ? "bg-brand-teal" : "bg-night"}`}>
      <span className={`block h-6 w-6 rounded-full bg-night-text transition ${on ? "translate-x-5" : ""}`} />
    </button>
  );
}

function SettingsSheet({ onClose }: { onClose: () => void }) {
  const row = "flex h-16 items-center gap-3 rounded-xl bg-night px-4 text-[16px]";
  return (
    <div className="fixed inset-0 z-[60] mx-auto flex max-w-[430px] flex-col">
      <button aria-label="Close" onClick={onClose} className="flex-1 bg-night/70" />
      <div className="space-y-3 rounded-t-2xl bg-sheet px-3 pb-6 pt-5 text-night-text">
        <div className="relative mb-2 text-center text-[19px] font-semibold">Settings
          <button onClick={onClose} aria-label="Close" className="absolute right-2 text-night-sub">✕</button>
        </div>
        <div className={row}><Globe className="h-5 w-5" /> Language <span className="ml-auto flex items-center gap-1.5"><Flag code="ENG" size={18} /> English</span></div>
        <button onClick={() => toast.success("You are on the latest version")} className={`${row} w-full`}><RefreshCw className="h-5 w-5" /> Check Update <span className="ml-auto text-[14px] text-night-sub">Latest Version</span></button>
        <div className={row}><Music className="h-5 w-5" /> Music On/Off <Toggle k="come-music" /></div>
        <div className={row}><Volume2 className="h-5 w-5" /> Effects On/Off <Toggle k="come-effects" /></div>
      </div>
    </div>
  );
}

type Note = { id: string; title: string; body: string; bad: boolean; at: string; fee?: number };
export function NotificationsSheet({ open, onClose, items = [], onTap }: { open: boolean; onClose: () => void; items?: Note[]; onTap?: ((n: Note) => void) | undefined }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 mx-auto flex max-w-[430px] flex-col font-mont">
      <button aria-label="Close" onClick={onClose} className="h-[150px] bg-night/70" />
      <div className="flex-1 overflow-y-auto rounded-t-2xl bg-sheet px-4 pt-5 text-night-text">
        <div className="relative flex items-center justify-center">
          <span className="absolute left-0 text-[13px] font-semibold text-brand-teal opacity-60">Mark All as Read</span>
          <h2 className="text-[19px] font-semibold">Notifications</h2>
          <button onClick={onClose} aria-label="Close" className="absolute right-0 text-[22px] text-night-sub">✕</button>
        </div>
        <WithdrawalInbox />
        <Tabs items={items} onTap={onTap} onClose={onClose} />
      </div>
    </div>
  );
}

function Tabs({ items, onTap, onClose }: { items: Note[]; onTap?: ((n: Note) => void) | undefined; onClose: () => void }) {
  const [t, setT] = useState<0 | 1>(0);
  return (
    <>
      <div className="mt-5 grid grid-cols-2 rounded-xl bg-night-deep p-1">
        {["Platform", "Personal"].map((l, i) => (
          <button key={l} onClick={() => setT(i as 0 | 1)} className={`h-10 rounded-lg text-[15px] ${t === i ? "bg-brand-teal text-night-text" : "text-night-sub"}`}>{l}</button>
        ))}
      </div>
      {t === 0 ? (
        <div className="mt-4 space-y-3 pb-6">
          {PLATFORM.map((n) => <PlatformCard key={n.id} n={n} onClose={onClose} />)}
        </div>
      ) : items.length > 0 ? (
        <div className="mt-4 max-h-[60vh] space-y-2.5 overflow-y-auto pb-6">
          {items.map((n) => (
            <div key={n.id} onClick={() => { if (n.fee) { onTap?.(n); onClose(); } }} className={`rounded-xl bg-night-tile p-3 ${n.fee ? "cursor-pointer active:bg-night" : ""}`}>
              <div className="flex items-center justify-between"><p className={`text-[15px] font-semibold ${n.bad ? "text-brand-red-soft" : "text-brand-green"}`}>{n.title}</p><span className="text-[11px] text-night-sub">{new Date(n.at).toLocaleString("en-IN", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</span></div>
              <p className="mt-1 text-[13px] leading-snug text-night-sub">{n.body}</p>
              {(n.fee ?? 0) > 0 && <p className="mt-1.5 text-[13px] font-semibold text-brand-yellow">View bank details →</p>}
            </div>
          ))}
        </div>
      ) : (
      <div className="flex flex-col items-center py-24 text-night-sub">
        <span className="text-[40px]">🔔</span>
        <p className="mt-3 text-[14px]">No notifications yet</p>
      </div>
      )}
    </>
  );
}
