import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { adminReferenceRank, adminReferenceRankMatches } from "@/lib/come.functions";
import { formatINR } from "@/lib/inr";

/** Pick any screenshot match (old or new), a mobile number and rank 1/2/3; the app then shows that rank's winning for that number. Display-only. */
export function ReferenceRankAdmin() {
  const qc = useQueryClient();
  const save = useServerFn(adminReferenceRank);
  const list = useServerFn(adminReferenceRankMatches);
  const { data } = useQuery({ queryKey: ["reference-rank-matches"], staleTime: 60_000, queryFn: () => list() });
  const matches = useMemo(() => data?.matches ?? [], [data]);
  const [baseId, setBaseId] = useState("");
  const [filter, setFilter] = useState("");
  const [phone, setPhone] = useState("7006011521");
  const [busy, setBusy] = useState<number | null>(null);
  const [last, setLast] = useState("");
  const [oldWin, setOldWin] = useState<49 | 60>(49);
  const shown = useMemo(() => {
    const q = filter.trim().toLowerCase();
    return q ? matches.filter((m) => m.label.toLowerCase().includes(q)) : matches;
  }, [matches, filter]);
  useEffect(() => {
    if (shown.length && !shown.some((m) => m.id === baseId)) setBaseId(shown[0]!.id);
  }, [shown, baseId]);
  const current = matches.find((m) => m.id === baseId);
  const pick = async (rank: 1 | 2 | 3) => {
    if (busy || !baseId) return;
    if (!/^\d{10}$/.test(phone)) { toast.error("Enter a 10-digit mobile number"); return; }
    setBusy(rank);
    try {
      const r = await save({ data: { baseId, phone, rank, oldWin } });
      const msg = `Rank ${rank} set: ${r.user} ${r.team} · ${formatINR(r.payout ?? 0)} on ${phone}`;
      setLast(msg);
      toast.success(msg);
      void qc.invalidateQueries();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(null);
    }
  };
  return (
    <div className="space-y-3 rounded-xl border border-brand-yellow/50 p-3">
      <p className="text-[14px] font-semibold text-night-text">Screenshot rank switch</p>
      <label className="block text-[12px] text-night-sub">
        Match
        <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Search match" className="mt-1 h-11 w-full rounded-[10px] bg-night-tile px-3 text-[14px] text-night-text" />
        <select value={baseId} onChange={(e) => setBaseId(e.target.value)} className="mt-1 h-11 w-full rounded-[10px] bg-night-tile px-3 text-[14px] text-night-text">
          {shown.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
        </select>
      </label>
      <label className="block text-[12px] text-night-sub">
        Mobile number
        <input inputMode="numeric" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))} className="mt-1 h-11 w-full rounded-[10px] bg-night-tile px-3 text-[14px] text-night-text" />
      </label>
      <div className="text-[12px] text-night-sub">
        Old matches winning
        <div className="mt-1 grid grid-cols-2 gap-2">
          {([49, 60] as const).map((v) => (
            <button key={v} type="button" aria-pressed={oldWin === v} onClick={() => setOldWin(v)} className={`h-10 rounded-[10px] font-bold ${oldWin === v ? "btn-yellow text-night-text" : "bg-night-tile text-night-text"}`}>₹{v}</button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {([1, 2, 3] as const).map((r) => (
          <button key={r} type="button" disabled={busy !== null || !current?.ranks.includes(r)} onClick={() => void pick(r)} className="btn-yellow h-11 rounded-[10px] font-bold text-night-text disabled:opacity-40">
            {busy === r ? "..." : `Rank ${r}`}
          </button>
        ))}
      </div>
      {last && <p className="text-[12px] text-brand-teal">{last}</p>}
      <p className="text-[11px] text-night-sub">Any match, old or new. Only changes what the screen shows. Wallet balance is not changed. The other teams of this number show ₹49, and this number's older screenshot matches show the old matches winning chosen above.</p>
    </div>
  );
}
