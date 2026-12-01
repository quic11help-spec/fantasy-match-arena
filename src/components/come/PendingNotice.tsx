import { withdrawalReceipt } from '@/lib/withdrawal-receipt';

/** Professional "under review" notice for pending deposits / withdrawals. */
function pendingCopy(kind: string, isFee = false) {
  if (kind === "withdraw")
    return {
      title: "Withdrawal under bank processing",
      body: "Your withdrawal request has been received and is being processed by the bank. The amount is usually credited to your bank account within 15–25 minutes. During peak hours or bank maintenance it may take a little longer. Please do not submit the same request again.",
    };
  if (isFee)
    return {
      title: "Fee payment under verification",
      body: "Your bank verification fee payment is being verified with the bank. This usually takes 15���20 minutes. Once confirmed, you will receive a notification and can re-initiate your withdrawal.",
    };
  return {
    title: "Deposit under verification",
    body: "Your payment is being verified with the bank using the UTR/reference number. The amount is usually credited to your balance within 15–20 minutes. Please do not make the same payment again.",
  };
}

export function PendingNotice({ kind, isFee }: { kind: string; isFee?: boolean }) {
  const c = pendingCopy(kind, isFee);
  return (
    <div className="rounded-xl border border-brand-orange/40 bg-night-tile p-4">
      <p className="text-[15px] font-semibold text-brand-orange">{c.title}</p>
      <p className="mt-1 text-[13px] leading-relaxed text-night-sub">{c.body}</p>
      <p className="mt-2 text-[12px] text-night-dim">Need help? Contact Customer Support with your Order ID.</p>
    </div>
  );
}

/** Privacy-safe receipt; originals remain available only in bank editing/payment flows. */
export function WithdrawalReceipt({ transactionId, d, showCredit }: { transactionId: string; d: unknown; showCredit?: boolean }) {
  const receipt = withdrawalReceipt(transactionId,d);
  return (
    <div className="mt-3 rounded-[10px] bg-night-deep p-3 text-[13px]">
      <p className="mb-2 text-[12px] font-semibold uppercase tracking-wide text-night-sub">Withdrawal reference</p>
      <div className="space-y-1.5">
        <div className="flex justify-between gap-3"><span className="shrink-0 text-night-sub">Transaction ID</span><span className="min-w-0 max-w-[60%] break-all text-right font-mono text-[11px] text-night-text">{receipt.transactionId}</span></div>
        <div className="flex justify-between gap-3"><span className="shrink-0 text-night-sub">Account holder</span><span className="min-w-0 break-words text-right font-semibold text-night-text">{receipt.holder || "—"}</span></div>
        <div className="flex justify-between"><span className="text-night-sub">IFSC</span><span className="font-semibold text-night-text">{receipt.ifsc || "—"}</span></div>
      </div>
      {showCredit && (
        <p className="mt-2.5 text-[12px] leading-relaxed text-brand-green">Once the {receipt.reason === "limit" ? "limit increase fee" : "bank verification fee"} is confirmed, the transfer will be released and your winning amount will be credited to your saved bank account within 5 minutes.</p>
      )}
    </div>
  );
}
