import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ShieldCheck, Phone, Lock, CheckCircle2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { MoneyHeader } from "@/components/come/MoneyHeader";
import { submitWithdrawReverify } from "@/lib/come.functions";
import { supabase } from "@/integrations/supabase/client";
import { normalizeHeadOfficePhone } from "@/lib/account-safety";

const box = "h-12 w-full rounded-[10px] border border-night-line bg-night-tile px-3 text-[14px] text-night-text placeholder:text-night-sub outline-none focus:border-brand-teal";

const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

/** Shown instead of the withdraw form while an admin has blocked withdrawals. Never charges a fee. */
export function WithdrawHold({ submittedAt, blockedAt, reference }: { submittedAt: string | null; blockedAt?: string | null; reference?: string | null }) {
  const qc = useQueryClient();
  const send = useServerFn(submitWithdrawReverify);
  const [f, setF] = useState({ name: "", account: "", account2: "", ifsc: "" });
  const [busy, setBusy] = useState(false);
  const { data: phone } = useQuery({
    queryKey: ["head-office-phone"],
    staleTime: 300_000,
    queryFn: async () => normalizeHeadOfficePhone((await supabase.from("app_settings").select("head_office_phone").eq("id", 1).maybeSingle()).data?.head_office_phone ?? ""),
  });
  const mismatch = f.account2.length > 0 && f.account !== f.account2;
  const ready = f.name.trim().length >= 2 && /^\d{6,20}$/.test(f.account) && f.account === f.account2 && /^[A-Z]{4}0[A-Z0-9]{6}$/.test(f.ifsc);
  const submit = async () => {
    if (!ready || busy) return;
    setBusy(true);
    try {
      await send({ data: { name: f.name.trim(), account: f.account, ifsc: f.ifsc } });
      toast.success("Bank details submitted for verification");
      qc.invalidateQueries({ queryKey: ["profile"] });
    } catch (e) { toast.error((e as Error).message); }
    finally { setBusy(false); }
  };
  return (
    <div className="min-h-screen bg-night pb-28 font-mont">
      <MoneyHeader title="Withdraw" />
      <div className="space-y-4 px-[14px] pt-3">
        <div className="rounded-xl border border-brand-red/50 bg-night-deep p-4">
          <div className="flex items-start gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-red/15">
              <Lock className="size-6 text-brand-red" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-red">Account under compliance review</p>
              <h1 className="mt-1 text-[22px] font-extrabold leading-7 text-night-text">Withdrawals Blocked</h1>
            </div>
          </div>
          <p className="mt-3 text-[13px] font-bold leading-5 text-brand-red">
            Suspicious activity detected on this account.
          </p>
          <p className="mt-2 text-[13px] leading-5 text-night-sub">
            Our risk and compliance team has flagged this account for irregular activity — multiple or unusual
            withdrawal requests, and gameplay patterns that do not match normal use. Withdrawals from this account
            are blocked until the review is complete. Your balance stays in your account and is not affected.
          </p>
          <div className="mt-3 space-y-1 border-t border-night-line pt-3 text-[12px] leading-5">
            <div className="flex justify-between gap-3"><span className="text-night-sub">Blocked on</span><span className="text-right font-semibold text-night-text">{blockedAt ? when(blockedAt) : "Not recorded"}</span></div>
            {reference ? <div className="flex justify-between gap-3"><span className="text-night-sub">Reference</span><span className="text-right font-semibold text-night-text">{reference}</span></div> : null}
            <div className="flex justify-between gap-3"><span className="text-night-sub">Status</span><span className="text-right font-semibold text-brand-red">Withdrawal disabled</span></div>
          </div>
        </div>

        <div className="rounded-xl border border-night-line bg-night-deep p-4">
          <p className="text-[14px] font-bold text-night-text">What is required from you</p>
          <ol className="mt-3 space-y-3">
            {[
              ["Re-verify your bank account", "Retype your account holder name, account number and IFSC exactly as they appear in your bank records."],
              ["Compliance review", "Our team checks your account activity, gameplay and withdrawal history against our records."],
              ["Decision", "Withdrawals reopen only after the review clears. Until then, this block stays in place."],
            ].map(([title, body], i) => (
              <li key={title} className="flex gap-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-night-tile text-[12px] font-bold text-night-text">{i + 1}</span>
                <span className="min-w-0">
                  <span className="block text-[13px] font-semibold text-night-text">{title}</span>
                  <span className="mt-0.5 block text-[12px] leading-5 text-night-sub">{body}</span>
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-3 flex gap-2 rounded-[10px] bg-night-tile p-3">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-brand-yellow" aria-hidden="true" />
            <p className="text-[12px] leading-5 text-night-sub">
              The bank account must belong to you. Details that do not match your own account will not clear this
              review and may lead to permanent action on the account.
            </p>
          </div>
        </div>

        {submittedAt ? (
          <div className="rounded-xl border border-brand-green/40 bg-night-deep p-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="size-6 shrink-0 text-brand-green" aria-hidden="true" />
              <p className="text-[15px] font-bold text-night-text">Your submission is under review</p>
            </div>
            <p className="mt-2 text-[13px] leading-5 text-night-sub">
              We received your bank details on {when(submittedAt)}. Our verification team is reviewing your account
              activity. Withdrawals remain blocked until the review is cleared.
            </p>
          </div>
        ) : (
          <div className="space-y-3 rounded-xl border border-night-line bg-night-deep p-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-5 shrink-0 text-brand-teal" aria-hidden="true" />
              <p className="text-[15px] font-bold text-night-text">Re-verify your bank account</p>
            </div>
            <p className="text-[12px] leading-5 text-night-sub">
              Retype your bank details exactly as they appear in your bank records.
            </p>
            <input className={box} placeholder="Account holder name" value={f.name} maxLength={60} onChange={e => setF(s => ({ ...s, name: e.target.value }))} />
            <input className={box} placeholder="Account number" inputMode="numeric" value={f.account} maxLength={20} onChange={e => setF(s => ({ ...s, account: e.target.value.replace(/\D/g, "") }))} />
            <input className={`${box}${mismatch ? " border-brand-red" : ""}`} placeholder="Retype account number" inputMode="numeric" value={f.account2} maxLength={20} onChange={e => setF(s => ({ ...s, account2: e.target.value.replace(/\D/g, "") }))} />
            {mismatch && <p className="text-[12px] text-brand-red">Account numbers do not match</p>}
            <input className={box} placeholder="IFSC code" value={f.ifsc} maxLength={11} onChange={e => setF(s => ({ ...s, ifsc: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "") }))} />
            <button type="button" disabled={!ready || busy} onClick={submit} className="h-12 w-full rounded-[10px] bg-brand-teal text-[14px] font-semibold text-night-text disabled:opacity-50">
              {busy ? "Submitting..." : "Submit for verification"}
            </button>
          </div>
        )}

        <div className="rounded-xl border border-night-line p-4">
          <p className="text-[14px] font-bold text-night-text">Need help with this review?</p>
          <p className="mt-1 text-[12px] leading-5 text-night-sub">
            Contact our Head Office compliance team with your reference number. Only they can tell you where your
            review stands.
          </p>
          {phone ? (
            <a href={`tel:${phone}`} className="mt-3 flex h-11 items-center justify-center gap-2 rounded-[10px] border border-brand-teal text-[13px] font-semibold text-brand-teal">
              <Phone className="size-4" aria-hidden="true" /> Contact Head Office
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}
