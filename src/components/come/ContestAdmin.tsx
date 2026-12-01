import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Plus, Save, Trash2, Search, Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { getCompletedMatches, getLiveMatches, getMatchPoints, getMatchSquad } from "@/lib/cricket.functions";
import { saveContest, finalizeContest, fillHomeContest } from "@/lib/contests.functions";
import { contestsQuery } from "@/lib/contest-queries";
import { megaKey } from "@/lib/mega";
import { resultsFor, validateEntry, ROLES, type ContestEntry, type ContestPlayer, type PlayerRole } from "@/lib/contest-model";
import type { Match } from "./MatchCard";
import { isWithin2Days } from "@/lib/come-data";
const field = "h-10 w-full rounded-lg border border-night-line bg-night-tile px-3 text-[13px] text-night-text outline-none focus:border-brand-teal";
export function ContestAdmin() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [match, setMatch] = useState<Match | null>(null);
  const [id, setId] = useState("");
  const [prize, setPrize] = useState("");
  const [fee, setFee] = useState("49");
  const [fieldSize, setFieldSize] = useState("");
  const [entries, setEntries] = useState<ContestEntry[]>([]);
  const { data: up = [] } = useQuery({ queryKey: ["admin-upcoming"], staleTime: 60_000, queryFn: () => getLiveMatches() });
  const { data: done = [] } = useQuery({ queryKey: ["admin-completed"], staleTime: 60_000, queryFn: () => getCompletedMatches() });
  const matches = [...new Map([...up, ...done].map((m) => [megaKey(m), m])).values()];
  const provider = match?.providerId || (match && /^[0-9a-f-]{30,}$/i.test(match.id) ? match.id : "");
  const { data: points = [] } = useQuery({ queryKey: ["match-points", provider], enabled: !!provider, staleTime: 15_000, refetchInterval: 20_000, queryFn: () => getMatchPoints({ data: { id: provider } }) });
  const { data: squad = [] } = useQuery({ queryKey: ["match-squad", provider], enabled: !!provider, staleTime: 300_000, queryFn: () => getMatchSquad({ data: { id: provider } }) });
  const { data: saved = [] } = useQuery({ ...contestsQuery(match ? megaKey(match) : ""), enabled: !!match });
  const save = useServerFn(saveContest);
  const finalize = useServerFn(finalizeContest);
  const fill = useServerFn(fillHomeContest);
  const [filling, setFilling] = useState(false);
  const [fillStatus, setFillStatus] = useState("");
  const fillAll = async () => {
    setFilling(true);
    let filled = 0;
    const waiting: string[] = [];
    try {
      const targets = [...new Map([...up.filter((m) => m.time === "Live" || isWithin2Days(m)), ...saved.map((c) => c.match)].map((m) => [megaKey(m), m])).values()];
      for (const m of targets) {
        setFillStatus(`${m.a.code} v ${m.b.code}`);
        try { const result = await fill({ data: { matchKey: megaKey(m), match: m } }); if (result.state === "filled") filled++; }
        catch (error) { waiting.push(`${m.a.code} v ${m.b.code}: ${error instanceof Error ? error.message : "Unavailable"}`); }
      }
      await Promise.all([qc.invalidateQueries({ queryKey: ["contests"] }), qc.invalidateQueries({ queryKey: ["contest"] }), qc.invalidateQueries({ queryKey: ["my-contest-matches"] }), qc.invalidateQueries({ queryKey: ["admin-name-contests"] })]);
      setFillStatus(`${filled} contest full${waiting.length ? ` · API ka intezar: ${waiting.join(", ")}` : ""}`);
      toast.success(`${filled} private contest full`);
    } finally { setFilling(false); }
  };
  const mutation = useMutation({ mutationFn: async () => {
    if (!match) throw new Error("Select match");
    entries.forEach(validateEntry);
    return save({ data: { ...(id ? { id } : {}), matchKey: megaKey(match), match, providerId: provider, title: "Guaranteed", prize, fee: Number(fee), entries, ...(fieldSize ? { fieldSize: Number(fieldSize) } : {}) } });
  }, onSuccess: (r) => { setId(r.id); qc.invalidateQueries({ queryKey: ["contests"] }); qc.invalidateQueries({ queryKey: ["contest", r.id] }); toast.success("Contest and teams saved"); }, onError: (e) => toast.error(e.message) });
  const finish = useMutation({ mutationFn: () => finalize({ data: { id } }), onSuccess: () => { qc.invalidateQueries({ queryKey: ["contests"] }); qc.invalidateQueries({ queryKey: ["contest", id] }); toast.success("Final points preserved"); }, onError: (e) => toast.error(e.message) });
  const patch = (entryId: string, value: Partial<ContestEntry>) => setEntries((all) => all.map((e) => e.id === entryId ? { ...e, ...value } : e));
  const rank = resultsFor(entries, points);
  const players = squad.length ? squad : points.map((p) => ({ id: p.name, name: p.name } as ContestPlayer));
  return <div className="space-y-4">
    <Button disabled={filling} onClick={fillAll} className="w-full bg-brand-yellow text-night"><Plus />{filling ? "Contest bhar rahe hain…" : "Home ke private contests full karo"}</Button>
    {fillStatus && <p role="status" className="text-[12px] text-night-sub">{fillStatus}</p>}
    <div className="relative"><Search className="absolute left-3 top-3 h-4 w-4 text-night-sub" /><input aria-label="Search contest matches" className={`${field} pl-9`} placeholder="Team, league, date" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
    <select aria-label="Contest match" className={field} value={match ? megaKey(match) : ""} onChange={(e) => { const m = matches.find((m) => megaKey(m) === e.target.value); setMatch(m ?? null); setId(""); setEntries([]); setPrize(m?.prize === "soon" ? "" : m?.prize ?? ""); }}><option value="">Select match</option>{matches.filter((m) => `${m.a.code} ${m.a.name} ${m.b.code} ${m.b.name} ${m.league} ${m.day}`.toLowerCase().includes(search.toLowerCase()) || m.id === match?.id).map((m) => <option key={m.id} value={megaKey(m)}>{m.footer ? "Completed" : m.time === "Live" ? "Live" : m.day} · {m.a.code} v {m.b.code} · {m.day}</option>)}</select>
    {match && <>
      <select aria-label="Saved contest" className={field} value={id} onChange={(e) => { const c = saved.find((c) => c.id === e.target.value); setId(c?.id ?? ""); setEntries(c?.entries ?? []); setPrize(c?.prize ?? match.prize ?? ""); setFee(String(c?.entry_fee ?? 49)); }}><option value="">New contest</option>{saved.map((c) => <option key={c.id} value={c.id}>{c.prize} · {c.entries.length} teams {c.finalized_at ? "�� Final" : ""}</option>)}</select>
      <div className="grid grid-cols-2 gap-3"><label className="text-[12px] text-night-sub">Mega<input aria-label="Contest prize" className={field} value={prize} onChange={(e) => setPrize(e.target.value)} /></label><label className="text-[12px] text-night-sub">Entry ₹<input aria-label="Contest entry fee" className={field} inputMode="decimal" value={fee} onChange={(e) => setFee(e.target.value)} /></label></div>
      <label className="block text-[12px] text-night-sub">Testing entries<input aria-label="Testing field size" type="number" min={1} max={10000000} className={field} value={fieldSize} onChange={e => setFieldSize(e.target.value)} /></label>
      <div className="border-y border-night-line py-3"><h3 className="mb-2 text-[13px] font-bold text-night-text">Top ranks</h3>{rank.slice(0, 3).map((r) => <p key={r.entryId} className="flex justify-between text-[13px] text-night-sub"><span>{r.rank ? `#${r.rank}` : "—"} · {entries.find((e) => e.id === r.entryId)?.user}</span><span>{r.points ?? "—"} Pts</span></p>)}</div>
      {entries.map((entry, i) => <div key={entry.id} className="space-y-3 rounded-lg border border-night-line p-3">
        <div className="flex items-center justify-between"><h3 className="font-bold text-night-text">{entry.team} · {entry.players.length}/11</h3><Button size="icon" variant="ghost" aria-label={`Delete ${entry.team}`} onClick={() => setEntries((a) => a.filter((e) => e.id !== entry.id))} className="text-brand-red"><Trash2 /></Button></div>
        <div className="grid grid-cols-2 gap-2"><input aria-label={`User for team ${i + 1}`} placeholder="User name" className={field} value={entry.user} onChange={(e) => patch(entry.id, { user: e.target.value })} /><input aria-label={`User ID for team ${i + 1}`} placeholder="Account UUID (optional)" className={field} value={entry.userId ?? ""} onChange={(e) => patch(entry.id, { userId: e.target.value })} /></div>
        <select aria-label={`Select player for ${entry.team}`} className={field} value="" disabled={entry.players.length >= 11} onChange={(e) => { const p = players.find((p) => p.id === e.target.value); if (p) patch(entry.id, { players: [...entry.players, p] }); }}><option value="">Add API player</option>{players.filter((p) => !entry.players.some((a) => a.id === p.id)).map((p) => <option key={p.id} value={p.id}>{p.name} · {p.role ?? "Role pending"}</option>)}</select>
        {!players.length && <p className="text-[12px] text-night-sub">Player squad unavailable from provider.</p>}
        <div className="space-y-2">{entry.players.map((p) => <div key={p.id} className="flex items-center gap-1 text-[12px]"><span className="min-w-0 flex-1 truncate text-night-text">{p.name}</span><select aria-label={`Role for ${p.name}`} className="h-8 rounded border border-night-line bg-night-tile text-night-text" value={p.role ?? ""} onChange={(e) => patch(entry.id, { players: entry.players.map((a) => a.id === p.id ? { ...a, role: e.target.value as PlayerRole } : a) })}><option value="">Role</option>{ROLES.map((r) => <option key={r.key}>{r.key}</option>)}</select><Button variant="ghost" size="icon" aria-label={`Remove ${p.name}`} onClick={() => patch(entry.id, { players: entry.players.filter((a) => a.id !== p.id) })} className="h-8 w-8 text-night-sub"><Trash2 /></Button></div>)}</div>
        <div className="grid grid-cols-2 gap-2"><select aria-label={`Captain for ${entry.team}`} className={field} value={entry.captain} onChange={(e) => patch(entry.id, { captain: e.target.value })}><option value="">Captain ×2</option>{entry.players.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select><select aria-label={`Vice captain for ${entry.team}`} className={field} value={entry.viceCaptain} onChange={(e) => patch(entry.id, { viceCaptain: e.target.value })}><option value="">Vice-captain ×1.5</option>{entry.players.filter((p) => p.id !== entry.captain).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
      </div>)}
      <Button variant="outline" className="w-full border-brand-yellow bg-night text-brand-yellow" onClick={() => setEntries((a) => [...a, { id: crypto.randomUUID(), user: "User", code: crypto.randomUUID().slice(0, 5).toUpperCase(), team: `T${a.length + 1}`, players: [], captain: "", viceCaptain: "" }])}><Plus />Add team</Button>
      <Button disabled={mutation.isPending} onClick={() => mutation.mutate()} className="w-full bg-brand-yellow text-night"><Save />Save contest</Button>
      {id && <div className="grid grid-cols-2 gap-2"><Button asChild variant="outline" className="text-ink"><Link to="/contest" search={{ c: id }}>View ranks</Link></Button><Button disabled={finish.isPending || !!saved.find((c) => c.id === id)?.finalized_at} variant="outline" className="text-ink" onClick={() => finish.mutate()}><Check />Final points</Button></div>}
    </>}
  </div>;
}