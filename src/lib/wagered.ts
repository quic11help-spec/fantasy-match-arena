import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/** Total the signed-in user has spent on paid contest entries and predictions (their own rows only). */
export const myWageredQuery = queryOptions({
  queryKey: ["my-wagered"],
  queryFn: async () => {
    const [r, b] = await Promise.all([
      supabase.from("contest_entry_receipts").select("amount"),
      supabase.from("prediction_bets").select("amount"),
    ]);
    const sum = (rows: { amount: number | string }[] | null) => (rows ?? []).reduce((s, x) => s + Number(x.amount || 0), 0);
    return sum(r.data) + sum(b.data);
  },
  staleTime: 60_000,
});

/** Wager needed to reach each VIP level (index = level). */
const VIP_THRESHOLDS = [0, 100, 1000, 10000, 30000, 75000, 150000, 300000, 600000, 1200000, 2500000, 5000000, 10000000, 20000000, 50000000, 100000000];

export function vipLevel(wagered: number) {
  let lvl = 0;
  VIP_THRESHOLDS.forEach((t, i) => { if (wagered >= t) lvl = i; });
  const next = VIP_THRESHOLDS[lvl + 1];
  const prev = VIP_THRESHOLDS[lvl]!;
  return { lvl, next: next ?? null, need: next ? Math.max(0, next - wagered) : 0, pct: next ? Math.min(100, ((wagered - prev) / (next - prev)) * 100) : 100 };
}
