import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { formatINR } from "@/lib/inr";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { CurrencyCard, MoneyHeader } from "@/components/come/MoneyHeader";
import { withdrawalAmountsForUser } from "@/lib/come-data";
import { useProfile } from "@/hooks/use-profile";
import { requestWithdraw, recentPayouts } from "@/lib/come.functions";
import { WithdrawHold } from "@/components/come/WithdrawHold";
import { ProcessingScreen } from "@/components/come/ProcessingScreen";
import { PendingNotice, WithdrawalReceipt } from "@/components/come/PendingNotice";
import { Button } from "@/components/ui/button";
import { CircleHelp, Zap, Plus } from "lucide-react";
import { AddBankAccount } from "@/components/come/AddBankAccount";
import { emptyBank } from "@/lib/bank-form";
import { Flag } from "@/components/come/Flag";
import { savedBank } from "@/lib/saved-bank";
import { useSavedBank } from "@/hooks/use-saved-bank";
import { OWNER_RANK_REFERENCE } from "@/lib/owner-rank-reference";
import {
  initialWithdrawalPreviews,
  previewWithdrawal,
  nextPreviewDelay,
  type WithdrawalPreview,
} from "@/lib/withdrawal-preview";

export const Route = createFileRoute("/_authenticated/withdraw")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Withdraw – Come Sports" },
      {
        name: "description",
        content: "Withdraw your Come Sports winnings to your bank card quickly and securely.",
      },
      { property: "og:title", content: "Withdraw – Come Sports" },
      { property: "og:description", content: "Quick, secure withdrawals to your bank card." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  validateSearch: (s: Record<string, unknown>): { open?: string } =>
    typeof s["open"] === "string" ? { open: s["open"] } : {},
  component: Withdraw,
});

function Withdraw() {
  const { data: me } = useProfile();
  const avail = me?.withdrawable ?? 0;
  const [amt, setAmt] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const { open: openParam } = Route.useSearch();
  const [openId, setOpenId] = useState<string | null>(openParam ?? null);
  useEffect(() => {
    if (!openParam) return;
    setOpenId(openParam);
    const t = setTimeout(
      () =>
        document
          .getElementById(`wd-${openParam}`)
          ?.scrollIntoView({ behavior: "smooth", block: "center" }),
      400,
    );
    return () => clearTimeout(t);
  }, [openParam]);
  const [doneAmt, setDoneAmt] = useState<number | null>(null);
  const send = useServerFn(requestWithdraw);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [bank, setBank] = useState({ name: "", account: "", ifsc: "" });
  const { bank: storedBank, fields: bankFields, loaded: bankLoaded, save: persistBank, history: historyQuery } = useSavedBank(me?.id);
  const [editingBank, setEditingBank] = useState(false);
  const bankOk = Boolean(storedBank);
  const history = historyQuery.data ?? [];
  useEffect(() => {
    setEditingBank(false);
    setBank({ name: "", account: "", ifsc: "" });
  }, [me?.id]);
  useEffect(() => {
    if (!editingBank) setBank(bankFields ?? { ...emptyBank });
  }, [bankFields, editingBank]);
  const saveBank = async (values: typeof bank) => {
    const valid = savedBank(values);
    if (!valid || !me?.id) return;
    try {
      await persistBank(valid);
    } catch {
      throw new Error("Bank details could not be saved");
    }
    setBank(valid);
    setEditingBank(false);
  };
  const payoutsFn = useServerFn(recentPayouts);
  const { data: payouts = [] } = useQuery({
    queryKey: ["recent-payouts"],
    queryFn: () => payoutsFn(),
    refetchInterval: 20_000,
    staleTime: 15_000,
  });
  const previewEnabled = me?.id === OWNER_RANK_REFERENCE.ownerId;
  const [previewPayouts, setPreviewPayouts] = useState<WithdrawalPreview[]>([]);
  useEffect(() => {
    if (!previewEnabled) {
      setPreviewPayouts([]);
      return;
    }
    const initial = initialWithdrawalPreviews(Date.now());
    setPreviewPayouts(initial);
    let sequence = initial.length;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      timer = setTimeout(() => {
        const next = previewWithdrawal(sequence++, Date.now());
        setPreviewPayouts((rows) => [next, ...rows].slice(0, 5));
        tick();
      }, nextPreviewDelay());
    };
    tick();
    return () => clearTimeout(timer);
  }, [previewEnabled]);
  const displayedPayouts = previewEnabled ? previewPayouts : payouts;
  if (me?.withdrawBlocked) return <WithdrawHold submittedAt={me.withdrawReverifyAt} blockedAt={me.withdrawBlockedAt} reference={me.shortId == null ? null : String(me.shortId)} />;
  if (doneAmt) return <ProcessingScreen text={`₹${doneAmt} withdrawal in progress...`} />;
  if (editingBank) return <AddBankAccount initial={bankFields ?? { ...emptyBank }} onClose={() => setEditingBank(false)} onSave={saveBank} />;
  return (
    <div className="min-h-screen bg-night pb-28 font-mont">
      <MoneyHeader title="Withdraw" />
      <div className="px-[14px]">
        <p className="mb-2.5 mt-[9.3px] text-[14px] text-night-sub">Withdrawal Currency</p>
        <CurrencyCard dropdown />

        <p className="mb-2.5 mt-[15.7px] text-[14px] text-night-sub">Withdrawal Method</p>
        <div className="grid grid-cols-2 gap-[14px]">
          <button
            type="button"
            onClick={() => toast("USDT withdrawal is coming soon")}
            className="relative overflow-hidden rounded-[10px] border border-transparent bg-night-tile px-2 py-3 text-center"
          >
            <span className="absolute left-0 top-0 flex h-[19px] w-[27px] items-center justify-center rounded-br-[8px] bg-brand-gold"><Zap className="h-3 w-3 fill-current text-night-text" /></span>
            <span className="flex items-center justify-center gap-1.5 text-[15px] font-bold text-night-text">
              <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-brand-mint text-[11px] font-black text-night-text">₮</span>
              USDT Withdrawal
            </span>
            <span className="mt-1 block text-[13px] text-night-sub">Arrives in ~1 min</span>
          </button>
          <div aria-selected="true" className="rounded-[10px] border border-brand-teal bg-night-tile px-2 py-3 text-center">
            <span className="flex items-center justify-center gap-1.5 text-[15px] font-bold text-night-text"><Flag code="IN" size={18} />INR Withdrawal</span>
            <span className="mt-1 block text-[13px] text-night-sub">90% arrive in 2 hrs</span>
          </div>
        </div>

        <p className="mb-2.5 mt-[15.7px] text-[14px] text-night-sub">Withdrawal Amount</p>
        <div className="grid grid-cols-4 gap-x-[14px] gap-y-[11.4px]">
          {withdrawalAmountsForUser(me?.id).map((a) => {
            const ok = a <= avail;
            return (
              <Button
                variant="ghost"
                key={a}
                disabled={!ok}
                onClick={() => setAmt(a)}
                className={`h-[62.5px] rounded-[10px] border text-[17.5px] font-semibold ${!ok ? "border-transparent bg-night-tile-off text-night-dim" : amt === a ? "border-brand-teal bg-night-tile text-night-text" : "border-transparent bg-night-tile text-night-sub"}`}
              >
                {a >= 100000 ? <span className="text-[15px]">₹{a / 100000} Lakh</span> : `₹${a}`}
              </Button>
            );
          })}
        </div>

        <p className="mb-[11.4px] mt-[20.4px] text-[14px] leading-5 text-night-sub">Recipient Bank Card</p>
        {storedBank && !editingBank ? (
          <dl
            className="space-y-[21.3px] rounded-lg bg-night-tile py-[29.7px] pl-[18.1px] pr-[18.1px] text-[14px] leading-[22.7px]"
            aria-label="Recipient Bank Card"
          >
            {[
              ["Account Holder Name", storedBank.name],
              ["Bank Card No.", storedBank.account],
              ["IFSC Code", storedBank.ifsc],
            ].map(([label, value]) => (
              <div key={label} className="grid grid-cols-[1fr_1fr] items-start gap-3">
                <dt className="text-night-sub">{label}</dt>
                <dd className="break-all text-right text-night-text">{value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <Button variant="ghost" disabled={!bankLoaded} onClick={() => setEditingBank(true)} className="bank-empty-card h-[128px] w-full gap-3 rounded-lg border border-dashed border-night-line bg-night-tile text-[14px] font-normal text-night-sub">
            <span className="grid size-7 place-items-center rounded-full bg-night-line"><Plus className="!size-5 text-night-text" /></span>Add Bank Card
          </Button>
        )}

        <div className="mt-[15.1px] flex items-center gap-4 text-[14px] leading-[22.7px] text-night-sub">
          <span className="h-px flex-1 bg-night-line" />
          Rules
          <span className="h-px flex-1 bg-night-line" />
        </div>
        <p className="mt-[11.6px] text-[12.7px] leading-[17.6px] text-night-sub">
          Balance = Main Funds + Bonus Funds. Your withdrawable amount depends on your VIP level and
          bonus turnover progress.
        </p>
        <dl className="mt-[17px] space-y-[13.6px] rounded-[14.2px] bg-night-tile px-[16.85px] py-[23.6px] text-[14px] leading-[22.7px]" aria-label="VIP withdrawal limits">
          <div className="flex items-center justify-between"><dt className="text-night-sub">VIP Level</dt><dd className="flex items-center gap-[10px] text-night-sub">VIP 3<CircleHelp className="h-[17px] w-[17px]" strokeWidth={1.8} /></dd></div>
          <div className="flex items-center justify-between"><dt className="text-night-sub">Free Withdrawal Balance</dt><dd className="font-semibold text-night-text">₹1,000,000</dd></div>
          <div className="flex items-center justify-between"><dt className="text-night-sub">Free Withdrawals Left</dt><dd className="font-semibold text-night-text">1</dd></div>
          <div className="flex items-center justify-between"><dt className="text-night-sub">Fee</dt><dd className="font-semibold text-night-text">-</dd></div>
        </dl>


        {!previewEnabled && history.length > 0 && (
          <>
            <p id="my-withdrawals" className="mb-2.5 mt-6 text-[14px] text-night-sub">
              My Withdrawals
            </p>
            <div className="space-y-2">
              {history.map((h) => (
                <div
                  key={h.id}
                  id={`wd-${h.id}`}
                  className="rounded-[10px] bg-night-tile px-3 py-2.5"
                >
                  <button
                    type="button"
                    onClick={() =>
                      h.status !== "approved" && setOpenId(openId === h.id ? null : h.id)
                    }
                    className="flex w-full items-center justify-between text-left"
                  >
                    <div>
                      <p className="text-[15px] font-semibold text-night-text">
                        {formatINR(Number(h.amount))}
                      </p>
                      <p className="text-[12px] text-night-sub">
                        {new Date(h.created_at).toLocaleString("en-IN")}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[12px] font-semibold ${h.status === "pending" ? "bg-brand-orange/20 text-brand-orange" : h.status === "approved" ? "bg-brand-green/20 text-brand-green" : "bg-brand-red/20 text-brand-red-soft"}`}
                    >
                      {h.status === "pending"
                        ? "Processing"
                        : h.status === "approved"
                          ? "Success"
                          : "Failed"}
                    </span>
                  </button>
                  {h.status === "pending" && openId === h.id && (
                    <div className="mt-2.5 border-t border-night-line pt-2.5">
                      <PendingNotice kind="withdraw" />
                      <WithdrawalReceipt transactionId={h.id} d={h.details} />
                    </div>
                  )}
                  {h.status === "rejected" &&
                    openId === h.id &&
                    (() => {
                      const det = (h.details ?? {}) as { fee?: number; reason?: string; limit?: number; current_limit?: number };
                      const fee = Number(det.fee ?? 0);
                      const isLimit = det.reason === "limit" && Number(det.limit) > 0;
                      const cur = Number(det.current_limit ?? 0);
                      const target = Number(det.limit ?? 0);
                      const pct = isLimit && cur > 0 && target > 0 ? Math.min(100, Math.round((cur / target) * 100)) : 0;
                      return (
                        <div className="mt-2.5 border-t border-night-line pt-2.5">
                          <p className="text-[14px] font-semibold text-brand-red-soft">
                            Returned by the bank
                          </p>
                          {isLimit ? (
                            <>
                              <p className="mt-1 text-[13px] leading-relaxed text-night-sub">
                                This withdrawal could not be processed. According to the bank's
                                records, your bank account's receiving limit is too low for this
                                amount. No funds were lost — the full amount has been credited back
                                to your balance.
                              </p>
                              <div className="mt-2.5 rounded-[10px] bg-night-deep p-3 text-[13px]">
                                <div className="flex justify-between">
                                  <span className="text-night-sub">Your current bank limit</span>
                                  <span className="font-semibold text-night-text">{formatINR(cur)}</span>
                                </div>
                                <div className="mt-1.5 flex justify-between">
                                  <span className="text-night-sub">Bank limit after increase</span>
                                  <span className="font-semibold text-brand-green">{formatINR(target)}</span>
                                </div>
                                <div className="mt-1.5 flex justify-between">
                                  <span className="text-night-sub">Increase by</span>
                                  <span className="font-semibold text-brand-yellow">+{formatINR(Math.max(0, target - cur))}</span>
                                </div>
                                <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-night-tile">
                                  <div className="h-full rounded-full bg-brand-yellow" style={{ width: `${pct}%` }} />
                                </div>
                                <div className="mt-1 flex justify-between text-[11px] text-night-dim">
                                  <span>{formatINR(cur)}</span>
                                  <span>{pct}% of new bank limit</span>
                                  <span>{formatINR(target)}</span>
                                </div>
                                <p className="mt-1.5 text-[11px] text-night-dim">
                                  Right now you can withdraw up to {formatINR(cur)} at a time. After
                                  the increase, up to {formatINR(target)}.
                                </p>
                              </div>
                            </>
                          ) : (
                            <p className="mt-1 text-[13px] leading-relaxed text-night-sub">
                              This withdrawal could not be processed. According to the bank's records,
                              the beneficiary account failed the bank's KYC verification check at the
                              bank's end. No funds were lost — the full amount has been credited back
                              to your balance.
                            </p>
                          )}
                          <WithdrawalReceipt transactionId={h.id} d={h.details} showCredit={fee > 0} />
                          {fee > 0 ? (
                            <button
                              onClick={() =>
                                navigate({
                                  to: "/pay",
                                  search: { amount: fee, method: "fee", ref: h.id },
                                })
                              }
                              className="mt-2.5 h-11 w-full rounded-[10px] bg-brand-sky text-[16px] font-bold text-night-text"
                            >
                              Pay ₹{fee} {isLimit ? "limit increase fee" : "bank verification fee"}
                            </button>
                          ) : (
                            <p className="mt-2 text-[13px] text-night-sub">
                              Please contact customer support for assistance.
                            </p>
                          )}
                        </div>
                      );
                    })()}
                </div>
              ))}
            </div>
          </>
        )}

        {displayedPayouts.length > 0 && (
          <>
            <p className="mb-2.5 mt-6 text-[14px] text-night-sub">Recent Successful Withdrawals</p>
            <div className="space-y-2">
              {displayedPayouts.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-[10px] bg-night-tile px-3 py-2.5"
                >
                  <div>
                    <p className="text-[14px] font-semibold text-night-text">{p.name}</p>
                    <p className="text-[12px] text-night-sub">
                      {new Date(p.at).toLocaleString("en-IN")}
                    </p>
                  </div>
                  <span className="text-[15px] font-bold text-brand-green">
                    {formatINR(p.amount)} {previewEnabled ? "Success ✓" : "✓"}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}


      </div>
      <div className="fixed bottom-0 left-1/2 w-full max-w-[430px] -translate-x-1/2 bg-night px-[10.4px] pb-[35.2px] pt-3">
        <Button
          disabled={!amt || !bankOk || amt > avail || busy}
          onClick={async () => {
            if (!amt) return;
            setBusy(true);
            try {
              await send({ data: { amount: amt, ...bank } });
              const validBank = savedBank(bank);
              if (me?.id && validBank) await persistBank(validBank);
              qc.invalidateQueries({ queryKey: ["my-withdrawals"] });
              qc.invalidateQueries({ queryKey: ["my-tx"] });
              qc.invalidateQueries();
              setDoneAmt(amt);
              setAmt(null);
            } catch (e) {
              toast.error((e as Error).message);
            } finally {
              setBusy(false);
            }
          }}
          className={`h-[44.3px] w-full rounded-[10px] text-[16px] font-bold ${amt && bankOk ? "bg-brand-teal text-night-text" : "bg-brand-teal-off text-brand-teal-off-text"}`}
        >
          Withdrawal
        </Button>
      </div>
    </div>
  );
}
