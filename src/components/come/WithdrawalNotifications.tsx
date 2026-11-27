import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Bell, Clock3, Search, Send, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ComeLogo } from "./Logo";
import { formatINR } from "@/lib/inr";
import { withdrawalTransactionId } from '@/lib/withdrawal-receipt';
import {
  getWithdrawalNotices,
  getWithdrawalTargets,
  sendWithdrawalNotice,
} from "@/lib/withdrawal-notices.functions";
import {
  reviewRemaining,
  type WithdrawalTarget,
  type WithdrawalNotice,
} from "@/lib/withdrawal-notices";

const field =
  "h-11 w-full rounded-lg border border-night-line bg-night-tile px-3 text-sm text-night-text outline-none focus:border-brand-teal";

function NoticeCard({ notice }: { notice: WithdrawalNotice }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!notice.review_by || notice.status !== "pending") return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [notice.review_by, notice.status]);
  const remaining = reviewRemaining(notice.review_by, now, notice.status);
  const ref = withdrawalTransactionId(notice.transaction_id || notice.id);
  const issued = new Date(notice.created_at);
  const statusLabel =
    notice.status === "pending" ? "Under review" : notice.status === "approved" ? "Completed" : notice.status === "rejected" ? "Not processed" : notice.status;
  return (
    <article className="overflow-hidden rounded-xl border border-night-line bg-night-tile shadow-lg">
      <header className="flex items-center justify-between gap-3 bg-gradient-to-r from-brand-teal/25 via-night-tile to-night-tile px-4 py-3">
        <ComeLogo className="h-7" />
        <span className="rounded-full border border-brand-teal/50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-teal">
          Withdrawal notice
        </span>
      </header>
      <div className="h-0.5 bg-gradient-to-r from-brand-teal via-brand-green to-brand-yellow" />
      <div className="grid grid-cols-2 gap-x-3 gap-y-1 border-b border-night-line px-4 py-3 text-[11px] text-night-sub">
        <span>Transaction ID</span>
        <span className="break-all text-right font-mono text-night-text">{ref}</span>
        <span>Issued</span>
        <span className="text-right text-night-text">
          {Number.isFinite(issued.getTime()) ? issued.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "—"}
        </span>
        <span>Status</span>
        <span className="text-right font-semibold capitalize text-brand-green">{statusLabel}</span>
      </div>
      <div className="px-4 py-4">
        <p className="text-[11px] uppercase tracking-[0.12em] text-night-sub">Withdrawal amount</p>
        <p className="mt-1 text-3xl font-bold text-night-text">{formatINR(Number(notice.amount))}</p>
        <h3 className="mt-4 break-words text-base font-semibold text-night-text">{notice.title}</h3>
        <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-night-sub">{notice.body}</p>
        {remaining && (
          <div className="mt-4 rounded-lg border border-brand-yellow/40 bg-brand-yellow/10 px-3 py-3">
            <span className="flex items-center gap-2 text-xs text-night-sub">
              <Clock3 className="h-4 w-4 text-brand-yellow" />
              Review deadline
            </span>
            <p className="mt-1 font-mono text-2xl font-semibold tracking-wider text-brand-yellow">{remaining}</p>
            <p className="mt-0.5 text-[11px] text-night-sub">{new Date(notice.review_by ?? "").toLocaleString("en-IN")}</p>
          </div>
        )}
        <div className="mt-4 flex gap-2">
          <Link
            to="/transactions"
            className="flex-1 rounded-lg bg-brand-teal py-2.5 text-center text-sm font-semibold text-night-text"
          >
            View withdrawal
          </Link>
          <Link
            to="/withdraw"
            className="flex-1 rounded-lg border border-night-line py-2.5 text-center text-sm font-semibold text-night-text"
          >
            Bank details
          </Link>
        </div>
      </div>
      <footer className="flex items-start gap-2 border-t border-night-line bg-night-deep/40 px-4 py-3 text-[11px] leading-snug text-night-sub">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-green" />
        Come never asks for your OTP, PIN or a payment to release a withdrawal.
      </footer>
    </article>
  );
}

export function WithdrawalInbox() {
  const read = useServerFn(getWithdrawalNotices);
  const query = useQuery({
    queryKey: ["withdrawal-notices"],
    queryFn: () => read(),
    refetchInterval: 15_000,
  });
  // Like the original app: show this block only when the user actually has withdrawal updates.
  if (!query.data?.length) return null;
  return (
    <section className="mt-4 space-y-3">
      <div className="flex items-center gap-2 text-night-text">
        <Bell className="h-4 w-4 text-brand-teal" />
        <h3 className="text-sm font-semibold">Withdrawal updates</h3>
      </div>
      <p className="text-xs text-night-sub">
        Official updates about your withdrawal requests.
      </p>
      {query.isPending && (
        <p role="status" className="text-sm text-night-sub">
          Loading updates…
        </p>
      )}
      {query.isError && (
        <Button variant="outline" onClick={() => void query.refetch()}>
          Retry updates
        </Button>
      )}
      {query.data?.map((n) => (
        <NoticeCard key={n.id} notice={n} />
      ))}
      {query.data?.length === 0 && (
        <p className="text-sm text-night-sub">No withdrawal updates yet.</p>
      )}
    </section>
  );
}

export function WithdrawalNotificationAdmin() {
  const lookup = useServerFn(getWithdrawalTargets);
  const send = useServerFn(sendWithdrawalNotice);
  const [phone, setPhone] = useState("");
  const [targets, setTargets] = useState<WithdrawalTarget[] | null>(null);
  const [selected, setSelected] = useState("");
  const [noticeType, setNoticeType] = useState("review");
  const [title, setTitle] = useState("Withdrawal review in progress");
  const [body, setBody] = useState(
    "Your withdrawal request is being reviewed. Please check your withdrawal status for updates. Do not submit the same request again.",
  );
  const [deadline, setDeadline] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const target = targets?.find((t) => t.id === selected);
  async function search() {
    setBusy(true);
    setMessage("");
    setSelected("");
    setTargets(null);
    try {
      setTargets(await lookup({ data: { phone } }));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not find withdrawals");
    } finally {
      setBusy(false);
    }
  }
  async function submit() {
    if (
      !target ||
      !window.confirm(
        `Send withdrawal update for ${formatINR(Number(target.amount))} to ${target.username}?`,
      )
    )
      return;
    setBusy(true);
    setMessage("");
    try {
      await send({
        data: {
          transactionId: selected,
          title,
          body,
          reviewBy: deadline ? new Date(deadline).toISOString() : null,
        },
      });
      setMessage("Sent to the user's notification inbox. Chrome delivery is not connected.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not send update");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="space-y-4 text-night-text">
      <h2 className="flex items-center gap-2 text-lg font-semibold">
        <Bell className="h-5 w-5 text-brand-teal" />
        Withdrawal Notifications
      </h2>
      <p className="text-sm text-night-sub">
        Chrome delivery: not connected. Firebase web push requires the owner's authorization.
      </p>
      <label className="block text-sm">
        Notice type
        <select
          aria-label="Notice type"
          value={noticeType}
          className={`${field} mt-2`}
          onChange={(e) => {
            const next = e.target.value;
            setNoticeType(next);
            setDeadline("");
            setTitle(next === "documents" ? "Action needed: verify your bank details" : "Withdrawal review in progress");
            setBody(next === "documents"
              ? "As part of withdrawal verification, please confirm that the account holder name, account number and IFSC saved on your profile are correct and match the name on your Aadhaar and PAN records. If any detail needs correcting, update it from Bank details or contact Come Support. Your request will continue once the review is complete."
              : "Your withdrawal request is being reviewed. Please check your withdrawal status for updates. Do not submit the same request again.");
          }}
        >
          <option value="review">Withdrawal review</option>
          <option value="documents">Bank / Aadhaar / PAN details check</option>
        </select>
      </label>
      <label className="block text-sm">
        Mobile number
        <input
          aria-label="Notification mobile number"
          inputMode="numeric"
          maxLength={10}
          value={phone}
          onChange={(e) => {
            setPhone(e.target.value.replace(/\D/g, ""));
            setTargets(null);
            setSelected("");
          }}
          className={`${field} mt-2`}
        />
      </label>
      <Button
        disabled={busy || phone.length !== 10}
        onClick={() => void search()}
        className="w-full bg-brand-teal text-night-text"
      >
        <Search className="h-4 w-4" />
        Find withdrawals
      </Button>
      {targets?.length === 0 && (
        <p role="status" className="text-sm text-night-sub">
          No pending withdrawal found for this number.
        </p>
      )}
      {!!targets?.length && (
        <label className="block text-sm">
          Pending withdrawal
          <select
            aria-label="Pending withdrawal"
            className={`${field} mt-2`}
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
          >
            <option value="">Choose withdrawal</option>
            {targets.map((t) => (
              <option key={t.id} value={t.id}>
                {t.username} · {formatINR(Number(t.amount))} · {t.id.slice(0, 8)}
              </option>
            ))}
          </select>
        </label>
      )}
      {target && (
        <>
          <p className="text-sm text-night-sub">
            Amount: <strong className="text-night-text">{formatINR(Number(target.amount))}</strong>{" "}
            · Pending
          </p>
          <label className="block text-sm">
            Title
            <input
              value={title}
              maxLength={80}
              onChange={(e) => setTitle(e.target.value)}
              className={`${field} mt-2`}
            />
          </label>
          <label className="block text-sm">
            Message
            <textarea
              value={body}
              maxLength={500}
              onChange={(e) => setBody(e.target.value)}
              className={`${field} mt-2 h-28 py-3`}
            />
          </label>
          <label className="block text-sm">
            Review deadline (optional)
            <input
              type="datetime-local"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className={`${field} mt-2`}
            />
          </label>
          <p className="text-xs text-night-sub">
            Use only a real review deadline. It does not guarantee payment or require a fee.
          </p>
          <NoticeCard
            notice={{
              id: "preview",
              transaction_id: target.id,
              title,
              body,
              amount: target.amount,
              status: target.status,
              created_at: target.created_at,
              review_by:
                deadline && Number.isFinite(Date.parse(deadline))
                  ? new Date(deadline).toISOString()
                  : null,
            }}
          />
          <Button
            disabled={busy || !title.trim() || !body.trim()}
            onClick={() => void submit()}
            className="w-full bg-brand-teal text-night-text"
          >
            <Send className="h-4 w-4" />
            {busy ? "Sending…" : "Send notification"}
          </Button>
        </>
      )}
      {message && (
        <p role="status" className="break-words text-sm text-brand-yellow">
          {message}
        </p>
      )}
    </section>
  );
}
