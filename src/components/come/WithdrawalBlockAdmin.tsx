import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Lock } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { adminSetWithdrawBlock, adminSetWithdrawVerifyAmount } from "@/lib/come.functions";
import { formatINR } from "@/lib/inr";

const field = "h-11 w-full rounded-[10px] border border-night-line bg-night-tile px-3 text-[14px] text-night-text placeholder:text-night-sub outline-none focus:border-brand-teal";
type Reverify = { name?: string; account?: string; ifsc?: string } | null;

export function WithdrawalBlockAdmin() {
  const qc = useQueryClient();
  const setBlock = useServerFn(adminSetWithdrawBlock);
  const setVerify = useServerFn(adminSetWithdrawVerifyAmount);
  const changeVerify = async (u: { id: string }, amount: number | null) => {
    try {
      await setVerify({ data: { userId: u.id, amount } });
      toast.success(amount ? `Bank verification set to ₹${amount}` : "Bank verification turned off");
      qc.invalidateQueries({ queryKey: ["admin-users"] });
    } catch (e) { toast.error((e as Error).message); }
  };
  const [q, setQ] = useState(""), [fee, setFee] = useState(""), [busyId, setBusyId] = useState<string | null>(null);
  const { data: all = [] } = useQuery({
    queryKey: ["admin-users"], staleTime: 30_000,
    queryFn: async () => (await supabase.from("profiles").select("*").order("created_at", { ascending: false })).data ?? [],
  });
  const { data: history = [] } = useQuery({
    queryKey: ["admin-withdraw-block-history"], staleTime: 30_000,
    queryFn: async () => (await supabase.from("account_suspensions").select("id, user_id, action, reason, created_at")
      .in("action", ["withdraw_blocked", "withdraw_unblocked", "withdraw_reverified"]).order("created_at", { ascending: false }).limit(20)).data ?? [],
  });
  const blocked = all.filter(u => u.withdraw_blocked_at);
  const ql = q.trim().toLowerCase().replace(/^\+?91/, "");
  const matches = ql ? all.filter(u => !u.withdraw_blocked_at && `${u.username ?? ""} ${u.phone} ${u.short_id}`.toLowerCase().includes(ql)).slice(0, 8) : [];
  const names = new Map(all.map(u => [u.id, `${u.username || "No name"} · +91 ${u.phone}`]));
  const run = async (u: { id: string }, block: boolean) => {
    if (busyId) return;
    setBusyId(u.id);
    try {
      if (!block) await setVerify({ data: { userId: u.id, amount: null } }).catch(() => undefined);
      const r = await setBlock({ data: { userId: u.id, block, reason: block ? "Security check: bank account verification required" : "" } });
      if (block && fee) await setVerify({ data: { userId: u.id, amount: Number(fee) } });
      toast.success(block ? `${r.username || "User"}: withdrawals blocked` : `${r.username || "User"}: withdrawals unblocked`);
      setFee("");
      qc.invalidateQueries({ queryKey: ["admin-users"] });
      qc.invalidateQueries({ queryKey: ["admin-withdraw-block-history"] });
    } catch (e) { toast.error((e as Error).message); }
    finally { setBusyId(null); }
  };
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-brand-yellow/40 bg-night-deep p-3">
        <div className="flex items-center gap-2">
          <Lock className="size-5 shrink-0 text-brand-yellow" aria-hidden="true" />
          <p className="text-[14px] font-semibold text-night-text">Withdrawal blocked ({blocked.length})</p>
        </div>
        <p className="mt-1 text-[12px] leading-5 text-night-sub">
          These users can still log in and play, but cannot withdraw. Their Withdraw page asks them to retype
          account number, IFSC and name. You can also ask for a ₹1–₹10 bank verification payment, which is added back to their wallet when you approve the deposit. Unblock any time.
        </p>
        {!blocked.length && <p className="mt-3 text-[13px] text-night-sub">No withdrawal is blocked right now.</p>}
        <div className="mt-3 space-y-2.5">
          {blocked.map(u => {
            const rv = u.withdraw_reverify as Reverify;
            return (
              <div key={u.id} className="rounded-[10px] border border-night-line bg-night-tile p-3">
                <p className="text-[14px] font-semibold text-night-text">{u.username || "No name"}</p>
                <p className="text-[12px] text-night-sub">+91 {u.phone} · ID {u.short_id} · {formatINR(u.balance)}</p>
                <p className="mt-1 text-[12px] text-night-sub">Blocked: {u.withdraw_blocked_at ? new Date(u.withdraw_blocked_at).toLocaleString() : "—"}</p>
                <p className="mt-1 text-[12px] text-night-text">Reason: {u.withdraw_block_reason || "Not recorded"}</p>
                {rv ? (
                  <div className="mt-2 rounded-[8px] bg-night-deep p-2 text-[12px] text-night-text">
                    <p className="font-semibold text-brand-green">Bank details re-submitted {u.withdraw_reverify_at ? new Date(u.withdraw_reverify_at).toLocaleString() : ""}</p>
                    <p>Name: {rv.name}</p><p>Account: {rv.account}</p><p>IFSC: {rv.ifsc}</p>
                  </div>
                ) : <p className="mt-2 text-[12px] text-brand-yellow">Waiting for user to re-verify bank details</p>}
                <label className="mt-2 flex items-center justify-between gap-2 text-[12px] text-night-text">
                  <span>Bank verification payment (returned to wallet)</span>
                  <input className="h-9 w-20 rounded-[8px] border border-night-line bg-night-deep px-2 text-[13px]" inputMode="numeric" placeholder="Off"
                    aria-label="Verification fee" maxLength={2}
                    defaultValue={u.withdraw_verify_amount == null ? "" : String(Number(u.withdraw_verify_amount))}
                    onBlur={e => { const v = e.target.value.replace(/\D/g, ""); const cur = u.withdraw_verify_amount == null ? "" : String(Number(u.withdraw_verify_amount)); if (v !== cur) changeVerify(u, v ? Number(v) : null); }} />
                </label>
                <button type="button" disabled={busyId === u.id} onClick={() => run(u, false)}
                  className="mt-2 h-10 w-full rounded-[10px] bg-brand-teal text-[13px] font-semibold text-night-text disabled:opacity-50">
                  {busyId === u.id ? "Saving..." : "Unblock withdrawal"}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="space-y-2.5 rounded-xl border border-night-line p-3">
        <p className="text-[14px] font-semibold text-night-text">Block a withdrawal</p>
        <p className="text-[12px] leading-5 text-night-sub">Enter the mobile number, choose the verification fee, then block.</p>
        <input className={field} placeholder="Mobile number, name or User ID" inputMode="search" value={q} onChange={e => setQ(e.target.value)} />
        <input className={field} inputMode="numeric" placeholder="Verification fee ₹1–₹10 (blank = none)" aria-label="Verification fee"
          value={fee} onChange={e => setFee(e.target.value.replace(/\D/g, "").slice(0, 2))} />
        {fee && !(Number(fee) >= 1 && Number(fee) <= 10) && <p className="text-[12px] text-brand-red">Fee must be ₹1 to ₹10</p>}
        {ql && !matches.length && <p className="text-[12px] text-night-sub">No matching account.</p>}
        <div className="space-y-2">
          {matches.map(u => (
            <div key={u.id} className="flex items-center justify-between gap-2 rounded-[10px] bg-night-tile p-2.5">
              <span className="min-w-0">
                <span className="block truncate text-[13px] font-semibold text-night-text">{u.username || "No name"}</span>
                <span className="block text-[12px] text-night-sub">+91 {u.phone} · ID {u.short_id} · {formatINR(u.balance)}</span>
              </span>
              <button type="button" disabled={busyId === u.id} onClick={() => run(u, true)}
                className="h-9 shrink-0 rounded-[10px] bg-brand-red px-3 text-[12px] font-semibold text-night-text disabled:opacity-50">
                {busyId === u.id ? "Saving..." : "Block"}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2 rounded-xl border border-night-line p-3">
        <p className="text-[14px] font-semibold text-night-text">Withdrawal block history</p>
        {!history.length && <p className="text-[13px] text-night-sub">Nothing recorded yet.</p>}
        {history.map(h => (
          <div key={h.id} className="rounded-[10px] bg-night-tile p-2.5 text-[12px]">
            <span className={`mr-2 rounded px-1.5 py-0.5 font-semibold ${h.action === "withdraw_blocked" ? "bg-brand-red/15 text-brand-red" : h.action === "withdraw_unblocked" ? "bg-brand-green/15 text-brand-green" : "bg-brand-teal/15 text-brand-teal"}`}>
              {h.action === "withdraw_blocked" ? "BLOCKED" : h.action === "withdraw_unblocked" ? "UNBLOCKED" : "RE-VERIFIED"}
            </span>
            <span className="text-night-text">{names.get(h.user_id) ?? h.user_id}</span>
            <p className="mt-1 text-night-sub">{h.reason} · {new Date(h.created_at).toLocaleString()}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
