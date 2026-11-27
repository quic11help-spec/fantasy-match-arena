import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { ChevronDown, Copy, ExternalLink, FileText, HelpCircle, PencilLine, Search, BarChart3, ReceiptText } from "lucide-react";
import { TopHeader } from "@/components/come/TopHeader";
import { useProfile } from "@/hooks/use-profile";

export const Route = createFileRoute("/_authenticated/refer")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Refer & Earn – Come Sports" },
      { name: "description", content: "Invite friends to Come Fantasy and earn commission on every referral." },
      { property: "og:title", content: "Refer & Earn – Come Sports" },
      { property: "og:description", content: "Invite friends to Come Fantasy and earn commission." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Refer,
});

/** Referral code derived from the user's ID, e.g. 36176514 -> COME2RJ8Y */
function referCode(shortId: number) {
  return "COME" + shortId.toString(36).toUpperCase();
}

const TABS = ["Dashboard", "Referral", "Commission"] as const;
const hero = { background: "var(--refer-hero)" };

function WaIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 1.8a8.2 8.2 0 1 1-4.2 15.3l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 0 1 12 3.8Zm-3.3 4.4c-.2 0-.5 0-.7.3-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.2 5 4.4 2.5 1 3 .8 3.5.7.6 0 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4l-.5-.3-1.8-.9c-.2 0-.4-.1-.6.2l-.8 1c-.2.2-.3.2-.6.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.5l-.8-2c-.2-.5-.4-.4-.6-.4h-.5Z" />
    </svg>
  );
}

function Refer() {
  const { data: me } = useProfile();
  const [tab, setTab] = useState<(typeof TABS)[number]>("Dashboard");
  const code = me ? referCode(me.shortId) : "";
  const link = typeof window !== "undefined" && code ? `${window.location.origin}/?c=${code}` : "";
  const message = `Join Fantasy for just ₹1! New users keep getting coupons until you win. Use my referral code ${code} when you register. Play with me! ${link}`;

  const copy = (t: string, what: string) => { navigator.clipboard?.writeText(t); toast.success(`${what} copied`); };
  const share = async () => {
    if (navigator.share) { try { await navigator.share({ text: message }); } catch { /* cancelled */ } }
    else copy(message, "Invite message");
  };
  const whatsapp = () => window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank");

  return (
    <div className="min-h-screen bg-night-deep pb-28 font-mont text-night-text">
      <TopHeader />
      <nav className="flex justify-center gap-9 pt-5">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`relative pb-3 text-[16px] font-semibold ${tab === t ? "text-brand-sky" : "text-night-sub"}`}>
            {t}
            {tab === t && <span className="absolute bottom-0 left-1/2 h-[3px] w-6 -translate-x-1/2 rounded-full bg-brand-sky" />}
          </button>
        ))}
      </nav>

      {tab === "Dashboard" && <Dashboard onShare={share} onWa={whatsapp} />}
      {tab === "Referral" && <Referral code={code} link={link} copy={copy} created={me ? new Date().toLocaleDateString("en-GB") : ""} />}
      {tab === "Commission" && <Commission onShare={share} />}

      {tab !== "Dashboard" && (
        <div className="fixed bottom-6 left-1/2 z-30 w-[260px] -translate-x-1/2">
          <button onClick={whatsapp} className="flex h-[46px] w-full items-center justify-center gap-3 rounded-full bg-brand-whatsapp text-[16px] font-bold shadow-lg">
            <WaIcon /> WhatsApp
            <span className="mx-2 h-4 w-px bg-night-text/40" />
            <span onClick={(e) => { e.stopPropagation(); share(); }}><ExternalLink className="h-5 w-5" /></span>
          </button>
        </div>
      )}
    </div>
  );
}

function Dashboard({ onShare, onWa }: { onShare: () => void; onWa: () => void }) {
  const [side, setSide] = useState<"you" | "friend">("you");
  const rows = side === "you"
    ? [["Friend signs up", "₹30"], ["Friend first deposit", "₹80"], ["Friend bets", "0.8% of effective wagers"]]
    : [["Signs up with your code", "₹1 entry coupon"], ["First deposit", "Bonus coupons"], ["Until first win", "New coupons keep coming"]];
  return (
    <div className="px-3.5 pt-4">
      <div className="flex items-center rounded-2xl py-6" style={hero}>
        {[["₹95.42Cr", "Total Commission"], ["909123", "Total Referrals"]].map(([v, l], i) => (
          <div key={l} className={`flex-1 text-center ${i ? "border-l border-night-line" : ""}`}>
            <p className="text-[27px] font-bold">{v}</p>
            <p className="mt-1 text-[13px] leading-tight">{l}<br />Since 2025</p>
          </div>
        ))}
      </div>
      <div className="mt-5 flex gap-4">
        <button onClick={onWa} className="flex h-[44px] flex-1 items-center justify-center gap-3 rounded-[8px] bg-brand-whatsapp text-[17px] font-bold shadow-[inset_0_-3px_0_oklch(0_0_0/0.2)]">
          <WaIcon /> WhatsApp
        </button>
        <button onClick={onShare} aria-label="Share" className="grid h-[44px] w-[60px] place-items-center rounded-[8px] bg-night-bar"><ExternalLink className="h-5 w-5 text-night-sub" /></button>
      </div>
      <p className="mt-5 text-[15px] text-night-sub">For each friend referred</p>
      <div className="mt-3 rounded-2xl bg-night-panel p-4">
        <div className="flex rounded-[10px] bg-night-deep p-0.5 text-[14px]">
          {(["you", "friend"] as const).map((k) => (
            <button key={k} onClick={() => setSide(k)} className={`h-9 flex-1 rounded-[8px] ${side === k ? "bg-night-chip text-night-text" : "text-night-sub"}`}>
              {k === "you" ? "You get" : "Your friend gets"}
            </button>
          ))}
        </div>
        {rows.map(([l, v], i) => (
          <div key={l} className={`flex items-center justify-between py-4 text-[14px] ${i < 2 ? "border-b border-night-line" : ""}`}>
            <span className="text-night-sub">{l}</span><span>{v}</span>
          </div>
        ))}
      </div>
      <h2 className="mt-6 text-[18px] font-semibold">FAQ</h2>
      {([
        ["What is Refer & Earn?", "Invite friends with your referral code. You earn rewards when they sign up, make their first deposit and play contests."],
        ["How do I invite a friend?", "Tap WhatsApp or Share to send your invite message, or copy your code and link from the Referral tab."],
        ["When will I receive my commission?", "Commission is credited to your account after your friend's activity is verified."],
      ] as const).map(([q, a]) => <Faq key={q} q={q} a={a} />)}
    </div>
  );
}

function Faq({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-night-line">
      <button onClick={() => setOpen(!open)} className="flex w-full items-center gap-3 py-5 text-left text-[14px] text-night-sub">
        <Search className="h-4 w-4 text-brand-sky" /><span className="flex-1">{q}</span>
        <ChevronDown className={`h-5 w-5 transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <p className="pb-4 pl-7 text-[13px] leading-relaxed text-night-sub">{a}</p>}
    </div>
  );
}

function Referral({ code, link, copy, created }: { code: string; link: string; copy: (t: string, w: string) => void; created: string }) {
  const [sub, setSub] = useState<"c" | "a">("c");
  return (
    <div className="px-3.5 pt-6">
      <div className="flex rounded-[10px] bg-night-panel p-0.5 text-[14px]">
        {(["c", "a"] as const).map((k) => (
          <button key={k} onClick={() => setSub(k)} className={`h-9 flex-1 rounded-[8px] ${sub === k ? "bg-night-chip text-night-text" : "text-night-sub"}`}>
            {k === "c" ? "Campaigns" : "Assets"}
          </button>
        ))}
      </div>
      {sub === "a" ? (
        <p className="py-16 text-center text-[14px] text-night-sub">No assets yet</p>
      ) : (
        <>
          <div className="mt-4 flex justify-between text-[14px] text-brand-sky">
            <span className="flex items-center gap-1">Default sort <ChevronDown className="h-4 w-4" /></span>
            <button onClick={() => toast("Campaigns are coming soon")}>Create Campaign</button>
          </div>
          <div className="mt-3 rounded-2xl p-4" style={hero}>
            <div className="flex items-center gap-2">
              <span className="text-[15px]">Default campaign</span>
              <PencilLine className="h-4 w-4" />
              <span className="rounded-full border border-night-line px-2 py-0.5 text-[12px] text-night-sub">Default</span>
              <ExternalLink className="ml-auto h-5 w-5 text-night-sub" />
            </div>
            <p className="mt-2 border-b border-night-line pb-4 text-[13px] text-night-sub">Time Created: {created}</p>
            <div className="flex items-center justify-between py-3 text-[13px] text-night-sub">
              <span>Commission rate</span>
              <span>You <b className="font-medium text-night-text">100%</b> <span className="mx-1 text-night-line">|</span> Referrals <b className="font-medium text-night-text">0%</b></span>
            </div>
            {([["Referral code", code], ["Link", link.replace(/^https?:\/\//, "")]] as const).map(([l, v]) => (
              <div key={l} className="mb-2 flex items-center gap-3 rounded-[10px] bg-night-deep px-3 py-3.5 text-[13px]">
                <span className="text-night-sub">{l}</span>
                <span className="ml-auto break-all text-right">{v}</span>
                <button onClick={() => copy(l === "Link" ? link : code, l)} aria-label={`Copy ${l}`}><Copy className="h-4 w-4 shrink-0" /></button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function Commission({ onShare }: { onShare: () => void }) {
  return (
    <div className="px-3.5 pt-4">
      <div className="rounded-2xl p-4" style={hero}>
        <div className="flex items-center justify-between border-b border-night-line pb-4">
          <p className="text-[28px] font-bold">₹0</p>
          <button onClick={onShare} className="h-9 w-[100px] rounded-[8px] bg-brand-whatsapp text-[15px] font-bold shadow-[inset_0_-3px_0_oklch(0_0_0/0.2)]">Share</button>
        </div>
        <div className="flex pt-4 text-[13px]">
          <div className="flex-1 border-r border-night-line">
            <p className="text-night-sub">Total Commission</p>
            <p className="mt-2 flex items-center gap-1.5 text-[14px]">₹0 <ReceiptText className="h-4 w-4 text-night-sub" /></p>
          </div>
          <div className="flex-1 text-right"><p className="text-night-sub">Referrals</p><p className="mt-2 text-[14px]">0</p></div>
        </div>
      </div>

      <h2 className="mt-6 text-[16px] text-night-sub">Campaign Earnings</h2>
      <div className="mt-3 rounded-2xl bg-night-panel p-1.5">
        <div className="rounded-xl bg-night-bar p-3">
          <div className="flex justify-between"><p className="text-[22px] font-bold">₹0</p><span className="flex items-center gap-1 text-[14px] text-brand-sky">Last 7D <ChevronDown className="h-4 w-4" /></span></div>
          <p className="mt-1 flex items-center gap-1.5 text-[13px] text-night-sub">Total Earnings <HelpCircle className="h-4 w-4" /></p>
        </div>
        <div className="flex justify-between px-3 py-4 text-[13px]"><span className="text-night-sub">Default campaign</span><span>₹0</span></div>
      </div>

      <div className="mt-6 flex justify-between">
        <h2 className="text-[16px] text-night-sub">Conversion Funnel</h2>
        <span className="flex items-center gap-1 text-[14px] text-brand-sky">All Campaign <ChevronDown className="h-4 w-4" /></span>
      </div>
      <div className="mt-3 rounded-2xl bg-night-panel p-1.5">
        <div className="rounded-xl bg-night-bar p-3">
          <div className="flex justify-between"><p className="text-[22px] font-bold">0</p><span className="flex items-center gap-1 text-[14px] text-brand-sky">Last 7D <ChevronDown className="h-4 w-4" /></span></div>
          <div className="mt-1 flex items-center justify-between">
            <p className="text-[13px] text-night-sub">Commission Users</p>
            <span className="flex gap-1 rounded-[8px] bg-night-deep p-1"><FileText className="h-5 w-7 rounded bg-night-bar p-0.5" /><BarChart3 className="h-5 w-7 p-0.5 text-night-sub" /></span>
          </div>
        </div>
        {[["Visitors", 0], ["Registrations", 0], ["First Deposit", 0], ["Commission Users", 0]].map(([l, v]) => (
          <div key={l} className="flex justify-between px-3 py-4 text-[13px]"><span className="text-night-sub">{l}</span><span>{v}</span></div>
        ))}
      </div>
    </div>
  );
}
