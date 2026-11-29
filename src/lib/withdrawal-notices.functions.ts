import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { validateNotice, type WithdrawalNotice, type WithdrawalTarget } from "./withdrawal-notices";
import { assertActiveAccount } from "./account-safety";

export const getWithdrawalNotices = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.rpc("my_withdrawal_notices");
    if (error) throw new Error(error.message);
    return (data ?? []) as unknown as WithdrawalNotice[];
  });

export const getWithdrawalTargets = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { phone: string }) => {
    if (!/^\d{10}$/.test(d.phone)) throw new Error("Enter a 10-digit mobile number");
    return d;
  })
  .handler(async ({ context, data }) => {
    const { data: rows, error } = await context.supabase.rpc("withdrawal_notice_targets", {
      _phone: data.phone,
    });
    if (error) throw new Error(error.message);
    return (rows ?? []) as unknown as WithdrawalTarget[];
  });

export const sendWithdrawalNotice = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(validateNotice)
  .handler(async ({ context, data }) => {
    await assertActiveAccount(context);
    const { data: id, error } = await context.supabase.rpc("send_withdrawal_notice", {
      _transaction_id: data.transactionId,
      _title: data.title,
      _body: data.body,
      ...(data.reviewBy ? { _review_by: data.reviewBy } : {}),
    });
    if (error) throw new Error(error.message);
    return { id, delivery: "inbox" as const };
  });
