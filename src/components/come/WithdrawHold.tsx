import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ShieldCheck, Phone, Lock, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { MoneyHeader } from "@/components/come/MoneyHeader";
import { submitWithdrawReverify } from "@/lib/come.functions";
import { supabase } from "@/integrations/supabase/client";
import { normalizeHeadOfficePhone } from "@/lib/account-safety";

const box = "h-12 w-full rounded-[10px] border border-night-line bg-night-tile px-3 text-[14px] text-night-text placeholder:text-night-sub outline-none focus:border-brand-teal";

/** Shown while an admin has put withdrawals on hold. The optional ₹1–₹5 bank check is a normal deposit credited back to the wallet. */
export function WithdrawHold({ submittedAt, verifyAmount }: { submittedAt: string | null; verifyAmount: number | null }) {
  const qc = useQueryClient();
  const send = useServerFn(submitWithdrawReverify);
  const [f, setF] = useState({ name: "", account: "", account2: "", ifsc: "" });
  const [busy, setBusy] = useState(false);
  const { data: phone } = useQuery({
    queryKey: ["head-office-phone"],
    staleTime: 300_000,
    queryFn: async () => normalizeHeadOfficePhone((await supabase.from("app_settings").select("head_office_phone").eq("id", 1).maybeSingle()).data?.head_office_phone ?? ""),
  });
  const { data: verifyTx } = useQuery({
    queryKey: ["bank-verify-tx", submittedAt],
    enabled: !!verifyAmount,
    queryFn: async () => (await supabase.from("transactions").select("status, created_at").eq("kind", "deposit").eq("details->>bank_verify", "true").order("created_at", { ascending: false }).limit(1).maybeSingle()).data,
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
        <div className="rounded-xl border border-brand-yellow/40 bg-night-deep p-4 text-center">
          <Lock className="mx-auto size-9 text-brand-yellow" aria-hidden="true" />
          <h1 className="mt-2 text-[18px] font-bold text-night-text">Withdrawal on Hold</h1>
          <p className="mt-2 text-[13px] leading-5 text-night-sub">
            For your security, withdrawals on this account are temporarily on hold while our team completes a
            routine account and bank verification. Your balance is completely safe and nothing has been deducted.
          </p>
        </div>

        {submittedAt ? (
          <div className="rounded-xl border border-brand-green/40 bg-night-deep p-4 text-center">
            <CheckCircle2 className="mx-auto size-9 text-brand-green" aria-hidden="true" />
            <p className="mt-2 text-[15px] font-semibold text-night-text">Verification under review</p>
            <p className="mt-1 text-[13px] leading-5 text-night-sub">
              We received your bank details on {new Date(submittedAt).toLocaleString()}. Our verification team will
              review them and restore withdrawals once complete.
            </p>
            {verifyAmount ? (
              <div className="mt-3 rounded-[10px] border border-night-line p-3 text-left">
                <p className="text-[14px] font-semibold text-night-text">Bank account verification</p>
                <p className="mt-1 text-[12px] leading-5 text-night-sub">
                  To confirm this account belongs to you, send ₹{verifyAmount} from the same bank account you entered above.
                  The ₹{verifyAmount} will be added back to your wallet once verified.
                </p>
                {verifyTx && verifyTx.status !== "rejected" ? (
                  <p className={`mt-2 text-[13px] font-semibold ${verifyTx.status === "approved" ? "text-brand-green" : "text-brand-yellow"}`}>
                    {verifyTx.status === "approved" ? `₹${verifyAmount} received and added to your wallet` : `₹${verifyAmount} payment under review`}
                  </p>
                ) : (
                  <Link to="/pay" search={{ amount: verifyAmount, method: "upi", ref: undefined, verify: true }}
                    className="mt-3 flex h-11 items-center justify-center rounded-[10px] bg-brand-teal text-[14px] font-semibold text-night-text">
                    Verify with ₹{verifyAmount}
                  </Link>
                )}
              </div>
            ) : null}
          </div>
        ) : (
          <div className="space-y-3 rounded-xl border border-night-line bg-night-deep p-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-5 text-brand-teal" aria-hidden="true" />
              <p className="text-[15px] font-semibold text-night-text">Re-verify your bank account</p>
            </div>
            <p className="text-[12px] leading-5 text-night-sub">
              Please retype your bank details exactly as they appear in your bank records.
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
          <p className="text-[13px] font-semibold text-night-text">Need help?</p>
          <p className="mt-1 text-[12px] leading-5 text-night-sub">Our Head Office team can help with your verification.</p>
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
