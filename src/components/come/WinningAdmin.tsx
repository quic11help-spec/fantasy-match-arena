import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Calculator, Save, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { winningSetup, previewWinning, saveWinningDistribution, creditWinning } from "@/lib/winnings.functions";
import { defaultPayoutConfig, payoutDistribution, selectedWinning, type PayoutConfig, type WinningSelection } from "@/lib/winning-calculator";
import { formatINR } from "@/lib/inr";
import { inrLabel } from "@/lib/prize-breakup";

const field = "mt-1 h-10 w-full rounded-lg border border-night-line bg-night-tile px-2 text-[13px] text-night-text outline-none focus:border-brand-teal";
export function WinningAdmin() {
  const qc = useQueryClient();
  const setup = useServerFn(winningSetup);
  const preview = useServerFn(previewWinning);
  const save = useServerFn(saveWinningDistribution);
  const credit = useServerFn(creditWinning);
  const { data, isPending, error } = useQuery({ queryKey: ["winning-setup"], queryFn: () => setup() });
  const [shortId, setShortId] = useState("");
  const [matchId, setMatchId] = useState("");
  const [search, setSearch] = useState("");
  const [selections, setSelections] = useState<WinningSelection[]>([]);
  const [busy, setBusy] = useState(false);
  const [verified, setVerified] = useState(false);
  const user = data?.users.find((u) => u.short_id === Number(shortId));
  const contests = data?.contests ?? [];
  const matches = [...new Map(contests.filter((c) => c.provider_id).map((c) => [c.provider_id, c.match])).entries()];
  const visible = contests.filter((c) => c.provider_id === matchId);
  const calculation = useMemo(() => {
    if (!user || !selections.length) return { result: null, error: "" };
    try { return { result: selectedWinning(contests, selections, user.id), error: "" }; }
    catch (e) { return { result: null, error: (e as Error).message }; }
  }, [data, user, selections]);
  const change = (next: WinningSelection[]) => { setSelections(next); setVerified(false); };
  const update = (contestId: string, config: PayoutConfig) => change(selections.map((s) => s.contestId === contestId ? { ...s, config } : s));
  async function run(action: "preview" | "save" | "credit") {
    if (busy || !calculation.result) return;
    setBusy(true);
    try {
      const input = { data: { shortId: Number(shortId), selections } };
      if (action === "preview") { await preview(input); setVerified(true); toast.success("Final points matched with real API"); }
      if (action === "save") { await save(input); setVerified(true); toast.success("Distribution and rank winnings saved; wallet unchanged"); await qc.invalidateQueries({ queryKey: ["winning-setup"] }); qc.invalidateQueries({ queryKey: ["contests"] }); qc.invalidateQueries({ queryKey: ["contest"] }); }
      if (action === "credit") { const r = await credit(input); toast.success(`${formatINR(r.amount)} credited to ${r.username}`); qc.invalidateQueries({ queryKey: ["admin-wins"] }); qc.invalidateQueries({ queryKey: ["profile"] }); qc.invalidateQueries({ queryKey: ["admin-users"] }); }
    } catch (e) { setVerified(false); toast.error((e as Error).message); }
    finally { setBusy(false); }
  }
  return <section className="space-y-3 border-y border-night-line py-4 text-[13px] text-night-sub">
    <h2 className="font-semibold text-night-text">Automatic contest winnings</h2>
    {isPending && <p>Loading contests…</p>}{error && <p className="text-destructive">{error.message}</p>}
    <label className="block">User<select aria-label="Winning user" className={field} value={shortId} onChange={(e) => { setShortId(e.target.value); change([]); }}><option value="">Select user</option>{data?.users.map((u) => <option key={u.id} value={u.short_id}>{u.username ?? "User"} · {u.short_id}</option>)}</select></label>
    <input aria-label="Search winning matches" className={field} placeholder="Search team or match date" value={search} onChange={(e) => setSearch(e.target.value)} />
    <select aria-label="Winning match" className={field} value={matchId} onChange={(e) => { setMatchId(e.target.value); change([]); }}><option value="">Select saved match</option>{matches.filter(([, m]) => `${m.a.code} ${m.b.code} ${m.day}`.toLowerCase().includes(search.toLowerCase())).map(([id, m]) => <option key={id} value={id ?? ""}>{m.a.code} vs {m.b.code} · {m.day}</option>)}</select>
    {visible.map((contest) => {
      const selection = selections.find((s) => s.contestId === contest.id);
      const own = contest.entries.filter((e) => e.userId === user?.id);
      const config = selection?.config ?? defaultPayoutConfig(contest);
      let summary: ReturnType<typeof payoutDistribution> | null = null;
      try { summary = payoutDistribution(config); } catch { /* shown by calculation error */ }
      return <div key={contest.id} className="space-y-2 rounded-lg border border-night-line p-3">
        <label className="flex items-start gap-2 text-night-text"><input aria-label={`Select contest ${contest.id}`} type="checkbox" checked={!!selection} disabled={!user || !own.length || !contest.finalized_at} onChange={(e) => change(e.target.checked ? [...selections, { contestId: contest.id, entryIds: own.map((x) => x.id), config }] : selections.filter((s) => s.contestId !== contest.id))} /><span>{contest.title} · {contest.prize}<span className="block text-[11px] text-night-sub">{own.length} entered teams · {contest.private_testing ? "Private · no wallet credit" : "Public"}{!contest.finalized_at ? " · Final API points pending" : ""}</span></span></label>
        {selection && <>
          <div className="grid grid-cols-2 gap-2">
            <label>Total teams<input aria-label={`Total teams ${contest.id}`} type="number" min="1" className={field} value={config.totalTeams} onChange={(e) => update(contest.id, { ...config, totalTeams: Number(e.target.value) })} /></label>
            <label>Entry ₹<input aria-label={`Entry fee ${contest.id}`} type="number" min="1" className={field} value={config.entryFee} onChange={(e) => update(contest.id, { ...config, entryFee: Number(e.target.value) })} /></label>
            <label>Prize pool %<input aria-label={`Pool percentage ${contest.id}`} type="number" min="1" max="100" className={field} value={config.poolPercent} onChange={(e) => update(contest.id, { ...config, poolPercent: Number(e.target.value) })} /></label>
            <label>Fixed prize pool ₹<input aria-label={`Fixed pool ${contest.id}`} type="number" min="1" placeholder="Automatic" className={field} value={config.fixedPool ?? ""} onChange={(e) => update(contest.id, { ...config, fixedPool: e.target.value ? Number(e.target.value) : undefined })} /></label>
          </div>
          <label className="block">First prize ₹ (optional)<input aria-label={`First prize ${contest.id}`} type="number" min="1" placeholder="Automatic" className={field} value={config.firstPrize ?? ""} onChange={(e) => update(contest.id, { ...config, firstPrize: e.target.value ? Number(e.target.value) : undefined })} /></label>
          {summary && <dl className="grid grid-cols-2 gap-y-1 border-y border-night-line py-2"><dt>Collection</dt><dd className="text-right text-night-text">{formatINR(summary.collection)}</dd><dt>Prize pool</dt><dd className="text-right font-bold text-brand-green">{inrLabel(summary.pool)}</dd><dt>Remaining</dt><dd className="text-right">{formatINR(summary.retained)}</dd><dt>Winning ranks</dt><dd className="text-right">1–{summary.winners.toLocaleString("en-IN")}</dd></dl>}
          <div className="space-y-2">{own.map((entry) => { const row = calculation.result?.details.find((d) => d.contestId === contest.id)?.rows.find((r) => r.entryId === entry.id); return <label key={entry.id} className="flex items-center gap-2 border-b border-night-line pb-2"><input aria-label={`Include ${contest.id} ${entry.team}`} type="checkbox" checked={selection.entryIds.includes(entry.id)} onChange={(e) => change(selections.map((s) => s.contestId === contest.id ? { ...s, entryIds: e.target.checked ? [...s.entryIds, entry.id] : s.entryIds.filter((id) => id !== entry.id) } : s))} /><span className="flex-1 text-night-text">{entry.team}</span><span>{row?.points ?? "—"} pts</span><span>#{row?.rank?.toLocaleString("en-IN") ?? "—"}</span><span className="font-semibold text-brand-green">{row ? formatINR(row.payout ?? 0) : "—"}</span></label>; })}</div>
        </>}
      </div>;
    })}
    {matchId && !visible.length && <p>No saved contests for this match.</p>}
    {calculation.error && <p role="alert" className="text-destructive">{calculation.error}</p>}
    {calculation.result && <div className="border-y border-night-line py-3"><p>{calculation.result.teams} Teams · {calculation.result.contests} Contests</p><p className="text-[20px] font-bold text-brand-green">Winning {formatINR(calculation.result.amount)}</p><p>{verified ? "API points verified" : "API verification pending"}</p></div>}
    <div className="grid grid-cols-2 gap-2"><Button disabled={busy || !calculation.result} variant="outline" className="text-ink" onClick={() => run("preview")}><Calculator className="h-4 w-4" />Verify API</Button><Button disabled={busy || !calculation.result} className="bg-brand-teal text-night-text" onClick={() => run("save")}><Save className="h-4 w-4" />Save distribution</Button></div>
    <Button disabled={busy || !verified || !calculation.result?.canCredit} className="w-full bg-brand-green text-night-text" onClick={() => { if (window.confirm(`Credit ${formatINR(calculation.result?.amount ?? 0)} to ${user?.username ?? shortId}?`)) run("credit"); }}><Wallet className="h-4 w-4" />Credit calculated winning</Button>
  </section>;
}