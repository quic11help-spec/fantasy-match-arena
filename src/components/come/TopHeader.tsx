import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { myTxQuery, txNotice } from "@/lib/my-tx";
import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronDown } from "lucide-react";
import bellArt from "@/assets/topbar-bell.webp.asset.json";
import profileArt from "@/assets/home-nov24/default-profile.png.asset.json";
import { ComeLogo } from "./Logo";
import { Flag } from "./Flag";
import { WalletGlyph } from "./Icons";
import { WalletSheet } from "./WalletSheet";
import { WithdrawalReceipt } from "./PendingNotice";
import { ProfileDrawer, NotificationsSheet } from "./ProfileDrawer";
import { useProfile, money } from "@/hooks/use-profile";

import { supabase } from "@/integrations/supabase/client";
import { myWinsQuery } from "@/lib/my-wins";
import { ProfileNotice } from "./ProfileNotice";
import { Button } from "@/components/ui/button";

export function TopHeader({ reference = false }: { reference?: boolean }) {
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [notif, setNotif] = useState(false);
  const [feeId, setFeeId] = useState<string | null>(null);
  const { data: me, isError, refetch } = useProfile();
  const qc = useQueryClient();
  useEffect(() => {
    qc.prefetchQuery(myWinsQuery);
  }, [qc]);
  const navigate = useNavigate();
  const { data: txs = [] } = useQuery(myTxQuery(me?.id));
  const notes = useMemo(
    () =>
      txs.flatMap((t) => {
        const n = txNotice(t);
        if (!n) return [];
        const rawFee = n.fee ?? 0;
        const feePaid =
          rawFee > 0 &&
          txs.some(
            (x) =>
              x.kind === "deposit" &&
              (x.details as { ref?: string } | null)?.ref === t.id &&
              x.status !== "rejected",
          );
        return [
          {
            ...n,
            id: t.id,
            at: t.created_at,
            fee: feePaid ? 0 : rawFee,
            sig: `${t.id}:${t.status}:${rawFee}`,
          },
        ];
      }),
    [txs],
  );
  const [unread, setUnread] = useState(0);
  useEffect(() => {
    if (!me?.id) return;
    const key = `come-seen-${me.id}`;
    const raw = localStorage.getItem(key);
    const seen = new Set<string>(raw ? JSON.parse(raw) : []);
    const fresh = notes.filter((n) => !seen.has(n.sig));
    if (raw)
      fresh.slice(0, 3).forEach((n) => {
        const show = n.bad ? toast.error : toast.success;
        if (n.fee > 0)
          show(n.title, {
            description: n.body,
            duration: 8000,
            action: { label: "View Details", onClick: () => setFeeId(n.id) },
          });
        else show(n.title, { description: n.body, duration: 8000 });
      });
    if (fresh.length) {
      if (raw) {
        setUnread((u) => u + fresh.length);
        qc.invalidateQueries({ queryKey: ["profile"] });
      }
      localStorage.setItem(key, JSON.stringify(notes.map((n) => n.sig)));
    }
  }, [me?.id, notes, qc]);

  async function logout() {
    if (!window.confirm("Are you sure you want to log out?")) return;
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut().catch(() => supabase.auth.signOut({ scope: "local" }));
    navigate({ to: "/", replace: true });
  }

  return (
    <>
      <header
        className={`come-topbar sticky top-0 z-40 flex h-[58px] items-center gap-2 border-b border-night-line bg-grad-header px-3 font-mont ${reference ? "reference-header" : ""}`}
      >
        <ComeLogo className="h-8 pr-1" />
        <div className="come-topbar-pill ml-auto flex h-11 items-center rounded-xl bg-night-deep pl-2.5 pr-1.5">
          <Flag code="IN" size={20} />
          <span className="balance-amount ml-1.5 shrink-0 whitespace-nowrap text-night-text">
            {me ? money(me.balance) : "—"}
          </span>
          <ChevronDown className="come-topbar-chev h-4 w-4 text-night-sub" />
          <Button
            variant="ghost"
            onClick={() => setOpen(true)}
            aria-label="Open wallet"
            className="ml-2 flex h-10 w-[58px] shrink-0 items-center justify-center rounded-[10px] p-0 hover:bg-transparent active:translate-y-px"
          >
            <WalletGlyph className="h-full w-full" />
          </Button>
        </div>
        <button
          onClick={() => {
            setNotif(true);
            setUnread(0);
          }}
          aria-label="Notifications"
          className="come-topbar-bell relative ml-1.5 flex h-10 w-10 items-center justify-center rounded-[10px] bg-night-deep"
        >
          <img src={bellArt.url} alt="" className="come-topbar-art" />
          {unread > 0 && <span className="come-topbar-dot" />}
        </button>
        <div className="come-topbar-me relative ml-1">
          <button
            aria-label="Profile"
            onClick={() => setMenu((m) => !m)}
            className={`relative flex h-10 w-10 items-center justify-center rounded-[10px] bg-sheet ${menu ? "ring-2 ring-brand-yellow" : ""}`}
          >
            <img src={profileArt.url} alt="" className="come-topbar-art" />
          </button>
        </div>
      </header>
      {isError && !me && (
        <ProfileNotice
          retry={() => {
            void refetch();
          }}
        />
      )}
      <WalletSheet open={open} onClose={() => setOpen(false)} />
      <ProfileDrawer open={menu} onClose={() => setMenu(false)} me={me} onLogout={logout} />
      <NotificationsSheet
        open={notif}
        onClose={() => setNotif(false)}
        items={notes}
        onTap={(n) => {
          if (n.fee) {
            setNotif(false);
            setFeeId(n.id);
          }
        }}
      />
      {(() => {
        const n = notes.find((x) => x.id === feeId);
        const t = txs.find((x) => x.id === feeId);
        if (!n || !t) return null;
        const amt = money(Number(t.amount));
        return (
          <div
            className="fixed inset-0 z-[80] mx-auto flex max-w-[430px] items-end bg-night-deep/70"
            onClick={() => setFeeId(null)}
          >
            <div
              className="max-h-[85vh] w-full overflow-y-auto rounded-t-[18px] bg-night-tile p-4 pb-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-center justify-between">
                <p className="font-mont text-[16px] font-bold text-night-text">
                  Withdrawal returned by bank
                </p>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setFeeId(null)}
                  className="text-[22px] leading-none text-night-sub"
                >
                  ×
                </button>
              </div>
              {(() => {
                const det = t.details as { name?: string; account?: string; ifsc?: string; reason?: string; limit?: number; current_limit?: number } | null;
                const isLimit = det?.reason === "limit" && Number(det.limit) > 0;
                const cur = Number(det?.current_limit ?? 0);
                const target = Number(det?.limit ?? 0);
                const pct = isLimit && cur > 0 && target > 0 ? Math.min(100, Math.round((cur / target) * 100)) : 0;
                return (
                  <>
                    <div className="rounded-[10px] bg-night-deep p-3 text-[13px]">
                      <div className="flex justify-between">
                        <span className="text-night-sub">Withdrawal amount</span>
                        <span className="font-semibold text-night-text">₹{amt}</span>
                      </div>
                      <div className="mt-1.5 flex justify-between">
                        <span className="text-night-sub">Status</span>
                        <span className="font-semibold text-brand-red">Returned by the bank</span>
                      </div>
                      <div className="mt-1.5 flex justify-between">
                        <span className="text-night-sub">Order ID</span>
                        <span className="font-semibold text-night-text">
                          {t.id.slice(0, 8).toUpperCase()}
                        </span>
                      </div>
                    </div>
                    {isLimit ? (
                      <>
                        <p className="mt-3 text-[13px] leading-relaxed text-night-sub">
                          According to the bank's records, your bank account's receiving limit
                          is too low for this withdrawal. The full amount has been credited back to
                          your balance.
                        </p>
                        <div className="mt-3 rounded-[10px] bg-night-deep p-3 text-[13px]">
                          <div className="flex justify-between">
                            <span className="text-night-sub">Your current bank limit</span>
                            <span className="font-semibold text-night-text">
                              ₹{money(cur)}
                            </span>
                          </div>
                          <div className="mt-1.5 flex justify-between">
                            <span className="text-night-sub">Bank limit after increase</span>
                            <span className="font-semibold text-brand-green">
                              ₹{money(target)}
                            </span>
                          </div>
                          <div className="mt-1.5 flex justify-between">
                            <span className="text-night-sub">Increase by</span>
                            <span className="font-semibold text-brand-yellow">
                              +₹{money(Math.max(0, target - cur))}
                            </span>
                          </div>
                          <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-night-tile">
                            <div
                              className="h-full rounded-full bg-brand-yellow"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <div className="mt-1 flex justify-between text-[11px] text-night-dim">
                            <span>₹{money(cur)}</span>
                            <span>{pct}% of new bank limit</span>
                            <span>₹{money(target)}</span>
                          </div>
                          <p className="mt-1.5 text-[11px] text-night-dim">
                            Right now you can withdraw up to ₹{money(cur)} at a time. After the
                            increase, up to ₹{money(target)}.
                          </p>
                        </div>
                      </>
                    ) : (
                      <p className="mt-3 text-[13px] leading-relaxed text-night-sub">
                        According to the bank's records, the beneficiary account failed the bank's
                        KYC verification check at the bank's end. The full amount has been credited
                        back to your balance.
                      </p>
                    )}
                    <WithdrawalReceipt transactionId={t.id} d={det} showCredit />
                    <div className="mt-3 flex justify-between rounded-[10px] bg-night-deep p-3 text-[14px]">
                      <span className="text-night-sub">
                        {isLimit ? "Limit increase fee" : "Bank verification fee"}
                      </span>
                      <span className="font-bold text-brand-yellow">₹{money(n.fee)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setFeeId(null);
                        navigate({ to: "/pay", search: { amount: n.fee, method: "fee", ref: n.id } });
                      }}
                      className="mt-4 h-12 w-full rounded-[10px] bg-brand-yellow font-mont text-[15px] font-bold text-night-deep"
                    >
                      {isLimit
                        ? `Pay ₹${money(n.fee)} limit increase fee`
                        : `Pay ₹${money(n.fee)} bank verification fee`}
                    </button>
                  </>
                );
              })()}
            </div>
          </div>
        );
      })()}
    </>
  );
}
