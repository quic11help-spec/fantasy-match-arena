import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useProfile } from "@/hooks/use-profile";
import { creditPlacedWinning, editTestTeams, saveContestNames } from "@/lib/contests.functions";
import { contestResults, displayPayouts, type Contest } from "@/lib/contest-model";
import { getMatchPoints } from "@/lib/cricket.functions";
import { placementOptions } from "@/lib/test-placement";
import { formatINR } from "@/lib/inr";
import { referenceTeamIdentity } from '@/lib/reference-team-identity';

const field = "h-10 w-full rounded-lg border border-night-line bg-night-tile px-3 text-[13px] text-night-text outline-none focus:border-brand-teal";
const n = (v: number) => v.toLocaleString("en-IN");
export function LeaderboardNamesAdmin() {
  const qc = useQueryClient();
  const { data: profile } = useProfile();
  const [id, setId] = useState("");
  const [search, setSearch] = useState("");
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [account, setAccount] = useState("");
  const [count, setCount] = useState("1");
  const [band, setBand] = useState("");
  const [credit, setCredit] = useState(true);
  const creditWin = useServerFn(creditPlacedWinning);
  const saveNames = useServerFn(saveContestNames);
  const editTeams = useServerFn(editTestTeams);
  const { data: contests = [] } = useQuery({ queryKey: ["admin-name-contests", profile?.id], enabled: !!profile?.isAdmin, queryFn: async () => {
    const { data, error } = await supabase.from("match_contests").select("*").eq("private_testing", true).eq("private_owner_id", profile?.id ?? "").order("created_at", { ascending: false });
    if (error) throw new Error("Could not load saved leaderboards");
    return ((data ?? []) as unknown as Contest[]).map(referenceTeamIdentity);
  } });
  const { data: users = [] } = useQuery({ queryKey: ["admin-team-users"], enabled: !!profile?.isAdmin, staleTime: 60_000, queryFn: async () => {
    const { data } = await supabase.from("profiles").select("id, username, short_id").order("created_at", { ascending: false });
    return data ?? [];
  } });
  const contest = contests.find((c) => c.id === id);
  const apiId = contest?.final_snapshot ? "" : contest?.provider_id ?? "";
  const { data: points = [] } = useQuery({ queryKey: ["match-points", apiId], enabled: !!apiId, staleTime: 15000, refetchInterval: 20000, queryFn: () => getMatchPoints({ data: { id: apiId } }) });
  const bands = useMemo(() => { try { return contest?.final_snapshot ? placementOptions(contest) : []; } catch { return []; } }, [contest]);
  const results = contest ? displayPayouts(contest, contestResults(contest, points)) : [];
  const rows = results.flatMap((r) => {
    const entry = contest?.entries.find((e) => e.id === r.entryId);
    return entry ? [{ entry, result: r }] : [];
  }).filter(({ entry, result }) => `${edits[entry.id] ?? entry.user} ${entry.team} ${result.rank ?? ""}`.toLowerCase().includes(search.toLowerCase()));
  const refresh = () => Promise.all([qc.invalidateQueries({ queryKey: ["admin-name-contests"] }), qc.invalidateQueries({ queryKey: ["contests"] }), qc.invalidateQueries({ queryKey: ["contest", id] })]);
  const save = async () => {
    setBusy(true);
    try {
      await saveNames({ data: { id, edits: Object.entries(edits).map(([entryId, username]) => ({ entryId, username })) } });
      await refresh(); setEdits({}); toast.success("Leaderboard names saved");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not save names"); }
    finally { setBusy(false); }
  };
  const add = async () => {
    const b = bands[Number(band)];
    const user = users.find((u) => u.id === account);
    if (!b || !user) { toast.error("User aur rank/winning chuno"); return; }
    setBusy(true);
    try {
      await editTeams({ data: { id, action: "add", userId: user.id, user: user.username ?? `User${user.short_id}`, count: Number(count), from: b.from, to: b.to } });
      await refresh(); toast.success(`${count} team lag gayi`);
      if (credit) {
        const r = await creditWin({ data: { id, userId: user.id } });
        await Promise.all([qc.invalidateQueries({ queryKey: ["admin-team-users"] }), qc.invalidateQueries({ queryKey: ["my-wins"] })]);
        toast.success(`Balance mein ${formatINR(r.amount)} add (is match ki kul winning)`);
      }
    } catch (error) { toast.error(error instanceof Error ? error.message : "Team nahi lag payi"); }
    finally { setBusy(false); }
  };
  const remove = async (entryId: string) => {
    if (!window.confirm("Ye team hatani hai?")) return;
    setBusy(true);
    try { await editTeams({ data: { id, action: "remove", entryId } }); await refresh(); toast.success("Team hata di"); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Team nahi hati"); }
    finally { setBusy(false); }
  };
  return <section className="space-y-3 border-b border-night-line pb-5">
    <h2 className="text-[16px] font-semibold text-night-text">Leaderboard – team lagao</h2>
    <ol className="list-decimal space-y-0.5 pl-5 text-[12px] text-night-sub"><li>Match chuno</li><li>User chuno</li><li>Kitni team</li><li>Rank ya winning chuno (jaise ₹49)</li><li>"Team lagao" dabao – rank aur winning apne aap</li></ol>
    <select aria-label="Leaderboard to edit" className={field} value={id} onChange={(e) => { setId(e.target.value); setEdits({}); setSearch(""); setBand(""); }}><option value="">1. Match chuno</option>{contests.map((c) => <option key={c.id} value={c.id}>{c.match.a.code} v {c.match.b.code} · {c.match.day} · {c.prize} · {c.final_snapshot ? "Completed" : "Live / Upcoming"}</option>)}</select>
    {contest && <>
      {contest.final_snapshot ? <div className="space-y-2 rounded-lg border border-brand-yellow/40 p-3">
        <select aria-label="Team user" className={field} value={account} onChange={(e) => setAccount(e.target.value)}><option value="">2. User chuno</option>{users.map((u) => <option key={u.id} value={u.id}>{u.username ?? "User"} · {u.short_id}</option>)}</select>
        <div className="grid grid-cols-[80px_1fr] gap-2">
          <select aria-label="Team count" className={field} value={count} onChange={(e) => setCount(e.target.value)}>{Array.from({ length: 10 }, (_, i) => <option key={i} value={i + 1}>{i + 1} team</option>)}</select>
          <select aria-label="Rank or winning" className={field} value={band} onChange={(e) => setBand(e.target.value)}><option value="">4. Rank / winning</option>{bands.map((b, i) => <option key={i} value={i}>{b.from === b.to ? `Rank #${n(b.from)}` : `Rank #${n(b.from)}–${n(b.to)}`} · {b.amount ? formatINR(b.amount) : "No winning"}</option>)}</select>
        </div>
        <Button onClick={add} disabled={busy || !account || band === ""} className="w-full bg-brand-yellow text-night"><Plus />{busy ? "Lag rahi hai…" : "Team lagao"}</Button>
        <label className="flex items-center gap-2 text-[13px] text-night-text"><input type="checkbox" checked={credit} onChange={(e) => setCredit(e.target.checked)} className="h-4 w-4 accent-brand-yellow" />Winning user ke balance mein bhi add karo</label>
        <p className="text-[11px] text-night-sub">Points asli API se; rank aur winning apne aap. User ke Home aur My Matches mein match dikhega. Tick hai to balance bhi badhega (dobara lagane par purani winning replace hoti hai).</p>
      </div> : <p className="text-[12px] text-night-sub">Team lagane ke liye pehle Match Teams mein "Final points" dabao.</p>}
      <div className="flex items-center justify-between text-[12px] text-night-sub"><span>{contest.entries.length} teams dikh rahi · {contest.total_spots.toLocaleString("en-IN")} total</span><Button asChild variant="ghost" size="sm" className="text-brand-yellow"><Link to="/contest" search={{ c: id }}>Leaderboard kholo</Link></Button></div>
      <input aria-label="Search leaderboard usernames" className={field} placeholder="Username, team ya rank dhoondo" value={search} onChange={(e) => setSearch(e.target.value)} />
      <div className="grid grid-cols-[1fr_56px_86px_28px] gap-2 text-[12px] text-night-sub"><span>User / Team</span><span>Points</span><span className="text-right">Rank / Winning</span><span /></div>
      <div className="max-h-96 overflow-y-auto">{rows.map(({ entry, result }) => <div key={entry.id} className="grid grid-cols-[1fr_56px_86px_28px] items-center gap-2 border-b border-night-line py-2">
        <div className="min-w-0"><input aria-label={`Username ${entry.id}`} maxLength={24} className={field} value={edits[entry.id] ?? entry.user} onChange={(e) => setEdits((all) => ({ ...all, [entry.id]: e.target.value }))} /><span className="text-[11px] text-night-sub">{entry.team} · {entry.code}{entry.userId ? " · account" : ""}</span></div>
        <span className="text-[12px] text-night-text">{result.points ?? "—"}</span><div className="text-right text-[12px] text-night-text"><b>{result.rank ? `#${result.rank.toLocaleString("en-IN")}` : "—"}</b>{result.payout !== null && result.payout > 0 && <p className="text-brand-green">{formatINR(result.payout)}</p>}</div>
        {contest.final_snapshot ? <Button variant="ghost" size="icon" aria-label={`Remove ${entry.user} ${entry.team}`} disabled={busy} onClick={() => remove(entry.id)} className="h-7 w-7 text-brand-red"><Trash2 /></Button> : <span />}
      </div>)}</div>
      <Button onClick={save} disabled={busy || !Object.keys(edits).length} className="w-full bg-brand-yellow text-night"><Save />{busy ? "Saving…" : "Naam save karo"}</Button>
    </>}
  </section>;
}
