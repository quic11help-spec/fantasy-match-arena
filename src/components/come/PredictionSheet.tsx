import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { potentialWin, isMarketOpen, marketOptions, optionLabel, type Market } from "@/lib/predictions";
import { Button } from '@/components/ui/button';
import { PredictionIcon } from './PredictionIcon';

const QUICK = [10, 50, 100, 500];

export function PredictionSheet({ market, side, onClose }: { market: Market; side: string; onClose: () => void }) {
  const [amount, setAmount] = useState(50);
  const qc = useQueryClient();
  const opt = marketOptions(market).find((o) => o.key === side);
  const odds = opt?.odds ?? 0;
  const place = useMutation({
    mutationFn: async () => {
      if (!isMarketOpen(market)) throw new Error('This prediction is locked');
      const { error } = await supabase.rpc("place_prediction", { _market: market.id, _side: side, _amount: amount });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success(`Prediction placed: ${optionLabel(market, side)} ₹${amount}`);
      qc.invalidateQueries({ queryKey: ["profile"] });
      qc.invalidateQueries({ queryKey: ["prediction-bets"] });
      onClose();
    },
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50" onClick={onClose}>
      <div className="w-full max-w-[430px] rounded-t-2xl bg-paper p-4 font-roboto text-ink" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3">
          <p className="text-[15px] leading-5">{market.question}</p>
          <button onClick={onClose} aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
        <p className="mt-3 flex items-center gap-1 text-[14px]">Your pick: {opt?.logo ? <img src={opt.logo} alt="" className="h-5 w-5 object-contain" /> : (side === "yes" || side === "no") && <PredictionIcon side={side} />}<b className="text-prediction-label">{optionLabel(market, side)}</b> · {odds}x</p>
        <label className="mt-4 block text-[13px] text-ink-grey">Amount (₹)</label>
        <input type="number" inputMode="numeric" min={10} value={amount} onChange={(e) => setAmount(Number(e.target.value) || 0)}
          className="mt-1 h-11 w-full rounded-lg border border-paper-line bg-paper-box px-3 text-[17px] font-semibold" />
        <div className="mt-2 grid grid-cols-4 gap-2">
          {QUICK.map((q) => <button key={q} onClick={() => setAmount(q)} className="h-9 rounded-lg border border-paper-line text-[14px]">₹{q}</button>)}
        </div>
        <p className="mt-3 text-[14px] text-ink-grey">If correct you get <b className="text-ink">₹{potentialWin(amount, odds).toLocaleString("en-IN")}</b></p>
        <Button disabled={place.isPending || amount < 10 || amount > 100000 || !isMarketOpen(market)} onClick={() => place.mutate()}
          className="mt-4 h-12 w-full rounded-lg bg-brand-green text-[16px] font-bold text-night-text disabled:opacity-50">
          {place.isPending ? "Placing…" : `Confirm ₹${amount}`}
        </Button>
        <p className="mt-2 text-center text-[12px] text-ink-light">Minimum ₹10 · locks at {new Date(market.lock_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</p>
      </div>
    </div>
  );
}
