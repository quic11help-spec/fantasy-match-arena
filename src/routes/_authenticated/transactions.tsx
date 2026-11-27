import { PendingNotice, WithdrawalReceipt } from "@/components/come/PendingNotice";
import { withdrawalTransactionId } from '@/lib/withdrawal-receipt';
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown, ChevronRight, Copy, X, FileText, Wallet } from "lucide-react";
import { toast } from "sonner";
import { myTxQuery, type Tx } from "@/lib/my-tx";
import { useProfile } from "@/hooks/use-profile";
import { TopHeader } from "@/components/come/TopHeader";
import { CategoryBar } from "@/components/come/CategoryBar";
import { Flag } from "@/components/come/Flag";
import { SupportGlyph } from "@/components/come/Icons";

export const Route = createFileRoute("/_authenticated/transactions")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Transactions – Come Sports" },
      { name: "description", content: "View your Come Sports deposit, withdrawal, bonus and cash history." },
      { property: "og:title", content: "Transactions – Come Sports" },
      { property: "og:description", content: "Your deposit, withdrawal, bonus and cash history." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Transactions,
});

const TABS = ["Deposit", "Withdrawal", "Bonus", "Cash"] as const;
const KIND: Record<string, string> = { Deposit: "deposit", Withdrawal: "withdraw", Bonus: "bonus", Cash: "cash" };

const pad = (n: number) => String(n).padStart(2, "0");
const dm = (d: Date) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
const hms = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
const full = (d: Date) => `${dm(d)}/${d.getFullYear()} ${hms(d)}`;
const amt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));

const TX_HELP: [string, string][] = [
  ["Features", "See every deposit, withdrawal, contest entry and winning in one place, with its date, amount and status."],
  ["Help", "If a deposit or withdrawal shows Pending for a long time, contact Customer Support from the menu with the transaction details."],
  ["FAQ", "Deposits are added after approval. Withdrawals go to your saved bank account after review. Winnings are added automatically when a match is completed."],
];

function statusOf(t: Tx) {
  if (t.status === "approved") return { label: "Completed", cls: "text-brand-green" };
  if (t.status === "rejected") return { label: t.kind === "withdraw" ? "Failed · Bank issue" : "Failed", cls: "text-brand-red-soft" };
  return { label: t.kind === "withdraw" ? "Bank Processing" : "Processing", cls: "text-brand-green" };
}
function orderId(t: Tx) {
  const d = new Date(t.created_at);
  const pre = t.kind === "withdraw" ? "WDW" : "DEP";
  return `${pre}0126${String(d.getFullYear()).slice(2)}${pad(d.getMonth() + 1)}${pad(d.getDate())}${t.id.replace(/-/g, "").slice(0, 8).toUpperCase()}`;
}

function Transactions() {
  const { data: me } = useProfile();
  const [tab, setTab] = useState<(typeof TABS)[number]>("Deposit");
  const [open, setOpen] = useState<Tx | null>(null);
  const { data: rows = [], isLoading } = useQuery(myTxQuery(me?.id));

  const list = rows.filter((r) => r.kind === KIND[tab]);

  return (
    <div className="min-h-screen bg-night-deep pb-10 font-mont text-night-text">
      <TopHeader />
      <CategoryBar />
      <div className="px-4 pt-7">
        <div className="flex h-[58px] items-center gap-4 rounded-xl bg-night-tile px-4">
          <Wallet className="h-6 w-6 text-night-sub" />
          <span className="text-[16px]">Transactions</span>
          <ChevronDown className="ml-auto h-5 w-5 text-night-sub" />
        </div>

        <div className="mt-4 flex justify-between px-2">
          {TABS.map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`relative pb-3 text-[17px] font-medium ${tab === t ? "text-brand-teal" : "text-night-sub"}`}>
              {t}
              {tab === t && <span className="absolute bottom-0 left-1/2 h-[3px] w-5 -translate-x-1/2 rounded-full bg-brand-teal" />}
            </button>
          ))}
        </div>

        <div className="mt-3 rounded-xl bg-night-tile px-4">
          {isLoading ? (
            <p className="py-16 text-center text-[14px] text-night-sub">Loading…</p>
          ) : list.length === 0 ? (
            <div className="flex flex-col items-center py-14 text-night-dim">
              <FileText className="h-14 w-14" strokeWidth={1.5} />
              <p className="mt-4 text-[15px] text-night-sub">No records</p>
            </div>
          ) : (
            <>
              {list.map((t) => {
                const d = new Date(t.created_at);
                const s = statusOf(t);
                return (
                  <button key={t.id} onClick={() => setOpen(t)} className="flex w-full items-center border-b border-night-line py-4 text-left">
                    <div className="w-[42%]">
                      <p className="flex items-center gap-1.5 text-[15px] font-semibold">{amt(Number(t.amount))} <Flag code="IN" size={17} /></p>
                      <p className="mt-0.5 text-[14px] text-night-sub">{tab}</p>
                    </div>
                    <div className="w-[26%] text-[13px] leading-6 text-night-sub">
                      <p>{dm(d)}</p><p>{hms(d)}</p>
                    </div>
                    <span className={`flex-1 text-right text-[14px] leading-tight ${s.cls}`}>{s.label}</span>
                    <ChevronRight className="ml-2 h-4 w-4 shrink-0 text-night-sub" />
                  </button>
                );
              })}
              <p className="py-4 text-center text-[14px] text-night-sub">No more data available</p>
            </>
          )}
        </div>
      </div>

      <div className="mt-6 rounded-t-2xl bg-night-tile px-4 pb-8 pt-2">
        {TX_HELP.map(([l, body]) => (
          <details key={l} className="group border-b border-night-line">
            <summary className="flex h-[50px] w-full cursor-pointer list-none items-center text-[15px] text-night-sub">
              {l}<ChevronDown className="ml-auto h-4 w-4 transition-transform group-open:rotate-180" />
            </summary>
            <p className="pb-4 text-[13px] leading-relaxed text-night-sub">{body}</p>
          </details>
        ))}
      </div>

      {open && <Detail t={open} all={rows} onClose={() => setOpen(null)} />}
    </div>
  );
}

function Detail({ t, all, onClose }: { t: Tx; all: Tx[]; onClose: () => void }) {
  const navigate = useNavigate();
  const d = new Date(t.created_at);
  const s = statusOf(t);
  const isW = t.kind === "withdraw";
  const det = (t.details ?? {}) as { fee?: number; reason?: string; limit?: number; current_limit?: number };
  const failed = isW && t.status === "rejected";
  const fee = Number(det.fee ?? 0);
  const isLimit = det.reason === "limit" && Number(det.limit) > 0;
  const cur = Number(det.current_limit ?? 0);
  const target = Number(det.limit ?? 0);
  const pct = isLimit && cur > 0 && target > 0 ? Math.min(100, Math.round((cur / target) * 100)) : 0;
  const feeTx = all.find((x) => x.kind === "deposit" && (x.details as { ref?: string } | null)?.ref === t.id && x.status !== "rejected");
  const id = orderId(t);
  const shortId = `${id.slice(0, 11)}......${id.slice(-8)}`;
  const rows: [string, React.ReactNode][] = [
    [isW ? "Transaction ID" : "Payment Method", isW ? <span className="block max-w-[190px] break-all text-right font-mono text-[12px]">{withdrawalTransactionId(t.id)}</span> : (t.method ?? "UPI").toUpperCase()],
    ["Fee", failed && fee > 0 ? <span className="font-semibold text-brand-yellow">₹{fee} {isLimit ? "limit increase fee" : "bank verification fee"}</span> : <span className="text-brand-green">Free</span>],
    ["Order created time", full(d)],
  ];
  if (t.status === "approved") rows.push([isW ? "Funds arrival time" : "Completed time", full(d)]);
  return (
    <div className="fixed inset-0 z-50 mx-auto flex w-full flex-col overflow-y-auto overscroll-contain bg-night-deep pb-6 font-mont text-night-text">
      <div className="relative flex h-[80px] shrink-0 items-center justify-center">
        <h2 className="text-[18px] font-semibold">{isW ? "Withdrawal" : "Deposit"} details</h2>
        <SupportGlyph className="absolute right-[81px] h-6 w-6 text-night-sub" />
        <button onClick={onClose} aria-label="Close" className="absolute right-6"><X className="h-6 w-6 text-night-sub" /></button>
      </div>
      <p className="mt-2 text-center text-[34px] font-bold">₹{amt(Number(t.amount))}</p>
      <p className={`-mt-px text-center text-[15px] ${s.cls}`}>{s.label}</p>
      <div className="mx-[14px] mt-[35px] flex h-[62px] items-center rounded-xl bg-night-tile px-[17px]">
        <span className="text-[15px] text-night-sub">{isW ? "Withdrawal" : "Deposit"} Amount</span>
        <span className="ml-auto flex items-center gap-2 text-[17px] font-semibold"><Flag code="IN" size={29} /> ₹{amt(Number(t.amount))}</span>
      </div>
      <div className="mx-8 mt-[31px] space-y-4 text-[14px] leading-5">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between"><span>{k}</span><span>{v}</span></div>
        ))}
        <div className="flex justify-between">
          <span>Order ID</span>
          <button onClick={() => { navigator.clipboard?.writeText(id); toast.success("Order ID copied"); }} className="flex items-center gap-1.5">{shortId} <Copy className="h-4 w-4 text-night-sub" /></button>
        </div>
      </div>
      {t.status === "pending" && (
        <div className="mx-4 mt-6"><PendingNotice kind={t.kind} isFee={!!(t.details as { ref?: string } | null)?.ref} />{isW && <WithdrawalReceipt transactionId={t.id} d={t.details} />}</div>
      )}
      {failed && (
        <div className="mx-4 mt-6 rounded-xl border border-brand-red-soft/40 bg-night-tile p-4">
          <p className="text-[15px] font-semibold text-brand-red-soft">Returned by the bank</p>
          {isLimit ? (
            <>
              <p className="mt-1 text-[13px] leading-relaxed text-night-sub">This withdrawal could not be processed. According to the bank's records, your bank account's receiving limit is too low for this amount. No funds were lost — the full amount has been credited back to your balance. {fee > 0 ? "A one-time limit increase fee is applicable to raise your bank limit and re-initiate the transfer." : "Please contact customer support for assistance."}</p>
              <div className="mt-3 rounded-[10px] bg-night-deep p-3 text-[13px]">
                <div className="flex justify-between">
                  <span className="text-night-sub">Your current bank limit</span>
                  <span className="font-semibold text-night-text">₹{amt(cur)}</span>
                </div>
                <div className="mt-1.5 flex justify-between">
                  <span className="text-night-sub">Bank limit after increase</span>
                  <span className="font-semibold text-brand-green">₹{amt(target)}</span>
                </div>
                <div className="mt-1.5 flex justify-between">
                  <span className="text-night-sub">Increase by</span>
                  <span className="font-semibold text-brand-yellow">+₹{amt(Math.max(0, target - cur))}</span>
                </div>
                <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-night-tile">
                  <div className="h-full rounded-full bg-brand-yellow" style={{ width: `${pct}%` }} />
                </div>
                <div className="mt-1 flex justify-between text-[11px] text-night-dim">
                  <span>₹{amt(cur)}</span>
                  <span>{pct}% of new bank limit</span>
                  <span>₹{amt(target)}</span>
                </div>
                <p className="mt-1.5 text-[11px] text-night-dim">
                  Right now you can withdraw up to ₹{amt(cur)} at a time. After the increase, up to ₹{amt(target)}.
                </p>
              </div>
            </>
          ) : (
            <p className="mt-1 text-[13px] leading-relaxed text-night-sub">This withdrawal could not be processed. According to the bank's records, the beneficiary account failed the bank's KYC verification check at the bank's end. No funds were lost — the full amount has been credited back to your balance. {fee > 0 ? "A one-time bank verification fee is applicable to re-initiate the transfer through the bank." : "Please contact customer support for assistance."}</p>
          )}
          <WithdrawalReceipt transactionId={t.id} d={t.details} showCredit={fee > 0} />
          {fee > 0 && (
            <>
              <div className="mt-3 flex items-center justify-between text-[14px]"><span>{isLimit ? "Limit increase fee" : "Bank verification fee"}</span><span className="font-bold">₹{fee}</span></div>
              {feeTx ? (
                <p className={`mt-3 text-center text-[14px] font-semibold ${feeTx.status === "approved" ? "text-brand-green" : "text-brand-yellow"}`}>{feeTx.status === "approved" ? "Fee paid – please submit your withdrawal again" : "Fee payment processing"}</p>
              ) : (
                <button onClick={() => navigate({ to: "/pay", search: { amount: fee, method: "fee", ref: t.id } })} className="mt-3 h-11 w-full rounded-[10px] bg-brand-sky text-[16px] font-bold text-night-text">Pay ₹{fee}{isLimit ? " limit increase fee" : ""}</button>
              )}
            </>
          )}
        </div>
      )}
      <button onClick={() => toast("FAQ", { description: TX_HELP[2]![1] })} className="mx-[14px] mb-[10px] mt-auto flex h-12 shrink-0 items-center rounded-xl bg-night-tile pl-[17px] pr-[13px] text-[15px]">
        FAQ <ChevronRight className="ml-auto h-5 w-5 text-night-sub" />
      </button>
    </div>
  );
}
