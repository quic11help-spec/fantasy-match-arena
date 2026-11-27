import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { marketsQuery, marketOptions, optionLabel } from "@/lib/predictions";

/** Admin: add YES/NO prediction questions and settle them (winners get amount × multiplier). */
export function PredictionAdmin() {
  const qc = useQueryClient();
  const { data: markets = [] } = useQuery(marketsQuery);
  const [f, setF] = useState({ question: "", lock: "", yes_pct: "60", yes_odds: "1.5", no_odds: "2.4" });
  const refresh = () => qc.invalidateQueries({ queryKey: ["prediction-markets"] });
  const add = async () => {
    if (!f.question || !f.lock) { toast.error("Question and lock time needed"); return; }
    const { error } = await supabase.from("prediction_markets").insert({ question: f.question, lock_at: new Date(f.lock).toISOString(), yes_pct: +f.yes_pct, yes_odds: +f.yes_odds, no_odds: +f.no_odds });
    if (error) { toast.error(error.message); return; }
    toast.success("Prediction added"); setF({ ...f, question: "" }); refresh();
  };
  const settle = async (id: string, result: string) => {
    if (!confirm(`Settle as ${optionLabel(markets.find((x) => x.id === id), result)}? Winners will be paid.`)) { return; }
    const { data, error } = await supabase.rpc("settle_prediction", { _market: id, _result: result });
    if (error) { toast.error(error.message); return; }
    toast.success(`Settled · ${data} user(s) paid`); refresh();
  };
  const inp = "h-10 w-full rounded-[8px] bg-night-tile px-3 text-[14px] text-night-text";
  return (
    <div className="mt-6 space-y-2">
      <p className="text-[16px] font-semibold text-night-text">Predictions</p>
      <input className={inp} placeholder="Question" value={f.question} onChange={(e) => setF({ ...f, question: e.target.value })} />
      <input className={inp} type="datetime-local" value={f.lock} onChange={(e) => setF({ ...f, lock: e.target.value })} />
      <div className="grid grid-cols-3 gap-2">
        <input className={inp} placeholder="YES %" value={f.yes_pct} onChange={(e) => setF({ ...f, yes_pct: e.target.value })} />
        <input className={inp} placeholder="YES x" value={f.yes_odds} onChange={(e) => setF({ ...f, yes_odds: e.target.value })} />
        <input className={inp} placeholder="NO x" value={f.no_odds} onChange={(e) => setF({ ...f, no_odds: e.target.value })} />
      </div>
      <button onClick={add} className="h-10 w-full rounded-[8px] bg-brand-yellow font-semibold text-night">Add prediction</button>
      {markets.map((m) => (
        <div key={m.id} className="rounded-[8px] bg-night-tile p-2 text-[13px] text-night-text">
          <p>{m.question}</p>
          {m.status === "settled" ? <p className="mt-1 text-night-sub">Settled: {optionLabel(m, m.result ?? "")}</p> : (
            <div className="mt-1 flex gap-2">
              {[...marketOptions(m).map((o) => o.key), "void"].map((r) => <button key={r} onClick={() => settle(m.id, r)} className="rounded bg-night px-3 py-1">{r === "void" ? "VOID" : optionLabel(m, r)}</button>)}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
