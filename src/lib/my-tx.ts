import { supabase } from "@/integrations/supabase/client";

export type Tx = { id: string; kind: string; amount: number; status: string; method: string | null; created_at: string; details: unknown };

export const myTxQuery = (userId?: string) => ({
  queryKey: ["my-tx", userId],
  enabled: !!userId,
  staleTime: 15_000,
  refetchInterval: 15_000,
  queryFn: async () => {
    if (!userId) return [] as Tx[];
    return ((await supabase.from("transactions").select("id, kind, amount, status, method, created_at, details").eq("user_id", userId).order("created_at", { ascending: false }).limit(100)).data ?? []) as Tx[];
  },
});

/** Personal notification text for a decided request. fee > 0 on a rejected withdrawal means tapping it should open the fee payment page. */
export function txNotice(t: Tx): { title: string; body: string; bad: boolean; fee?: number | undefined } | null {
  if (t.status === "pending") return null;
  const amt = `₹${Number(t.amount).toLocaleString("en-IN")}`;
  const ok = t.status === "approved";
  const isFee = !!(t.details as { ref?: string } | null)?.ref;
  if (t.kind === "withdraw") {
    const d = t.details as { fee?: number; reason?: string; limit?: number; current_limit?: number } | null;
    const fee = Number(d?.fee ?? 0);
    if (ok) return { title: "Withdrawal successful", body: `Your withdrawal of ${amt} has been sent to your bank account.`, bad: false };
    if (d?.reason === "limit" && Number(d.limit) > 0) {
      const limit = `₹${Number(d.limit).toLocaleString("en-IN")}`;
      const cur = Number(d.current_limit ?? 0);
      const curText = cur > 0 ? ` Your bank account's current receiving limit is ₹${cur.toLocaleString("en-IN")}, so you can withdraw up to that amount right now.` : "";
      return { title: "Withdrawal rejected", body: `Your withdrawal of ${amt} could not be completed. According to the bank's records, your bank account's receiving limit is too low for this amount.${curText} The full ${amt} has been credited back to your balance.${fee > 0 ? ` To raise your bank limit to ${limit}, a one-time limit increase fee of ₹${fee} is required. Tap here to view the details.` : ""}`, bad: true, fee: fee > 0 ? fee : undefined };
    }
    return { title: "Withdrawal rejected", body: `Your withdrawal of ${amt} could not be completed. According to the bank's records, the beneficiary account failed the bank's KYC verification check at the bank's end. The full ${amt} has been credited back to your balance.${fee > 0 ? ` A one-time bank verification fee of ₹${fee} is required to re-initiate the transfer through the bank. Tap here to view the bank details.` : ""}`, bad: true, fee: fee > 0 ? fee : undefined };
  }
  if (isFee) return ok ? { title: "Bank verification fee received", body: `Your ${amt} bank verification fee has been received. The bank will re-verify your account — please submit your withdrawal again.`, bad: false } : { title: "Fee payment failed", body: `Your ${amt} bank verification fee could not be verified by the bank.`, bad: true };
  return ok ? { title: "Deposit successful", body: `${amt} has been added to your balance.`, bad: false } : { title: "Deposit failed", body: `Your deposit of ${amt} could not be verified.`, bad: true };
}
