import { ownerReferenceTiers } from "@/lib/owner-rank-reference";
import { BHWASW22_OWNER } from '@/lib/bhwasw22-owner-reference';
import { Link } from "@tanstack/react-router";
import { Sparkles, ChevronRight } from "lucide-react";
import { canOpenRankedTeam, canOpenTeam, participantBoardTeams } from "@/lib/team-access";
import { boardOpenLimit } from "@/lib/board-fill";
import { mergedBoardRows } from "@/lib/leaderboard-order";
import { indnzFirstEntry, indnzFirstHighlight, viewerEntryIds } from "@/lib/indnz-live-reference";
import type { Contest, ContestResult, PlayerScore } from "@/lib/contest-model";
import { referenceDisplayResults, referenceRatio } from "@/lib/contest-model";
import { privateFieldPage } from "@/lib/private-field";
import { breakup, autoTeams, tierAmount } from "@/lib/prize-breakup";
import { payoutDistribution } from "@/lib/winning-calculator";
import { liveDisplayTiers } from "@/lib/live-results";
import { Button } from "@/components/ui/button";
import avatar from "@/assets/match-avatar.png.asset.json";
import { Fragment, useEffect, useState } from "react";
import { useRouter } from "@tanstack/react-router";
import pitch from "@/assets/pitch-grass.webp.asset.json";
import male from "@/assets/player-male.png.asset.json";
import female from "@/assets/player-silhouette.png.asset.json";
import trophy from "@/assets/pitch-trophy.png.asset.json";
import { isWinningReferenceEntry, winningBoardLimit } from '@/lib/winning-reference-field';
export function EntryRows({ contest, results, scores = [], userId }: { contest: Contest; results: ContestResult[]; scores?: PlayerScore[]; userId?: string | undefined }) {
  const ratio = referenceRatio(contest, results);
  results = referenceDisplayResults(contest, results, userId);
  const router = useRouter();
  const [shown, setShown] = useState(() => boardOpenLimit(contest) ? 1000 : 100);
  const locked = Array.from({ length: Math.ceil(shown / 100) }, (_, page) => privateFieldPage(contest, contest.final_snapshot?.points ?? scores, page * 100)).flat();
  const more = privateFieldPage(contest, contest.final_snapshot?.points ?? scores, shown, 1).length > 0;
  useEffect(() => {
    const first = results[0];
    if (!first || !canOpenRankedTeam(first.rank)) return;
    void router.preloadRoute({ to: "/team", search: { c: contest.id, e: first.entryId } }).catch(() => {});
    [pitch, male, female, trophy].forEach((asset) => { const image = new Image(); image.src = asset.url; });
  }, [router, contest.id, results[0]?.entryId]);
  const owned = viewerEntryIds(contest, userId);
  const limited = boardOpenLimit(contest);
  const ranked = limited ? participantBoardTeams(results, owned) : results;
  const rows = mergedBoardRows(ranked, locked, owned, more, !!contest.final_snapshot?.referenceResults?.length);
  const tiers = liveDisplayTiers(contest, contest.payout_config ? payoutDistribution(contest.payout_config).tiers : breakup(contest.prize || "", contest.total_spots || autoTeams(contest.prize || "")), userId);
  const winLine = (amount: number | null | undefined) => amount !== null && amount !== undefined && amount > 0 ? <p className="text-[11px] font-semibold text-result-green">Win ₹{amount.toLocaleString("en-IN")}</p> : null;
  return <div>{rows.map((item, index) => {
    if (item.kind === "locked") { const row = item.row; return <div key={row.id} className="reference-leader-row"><img src={avatar.url} alt="" className="h-9 w-8 object-contain" /><div className="min-w-0"><p className="truncate text-[14px]">{row.user} <span className="text-[11px] text-ink-grey">T1</span></p>{winLine(contest.final_snapshot ? null : tierAmount(tiers, row.rank))}</div><span className="text-right text-[14px] text-ink-grey">{(Math.round(row.points * ratio * 2) / 2).toLocaleString("en-IN")}</span><span className="text-right text-[14px]">#{row.rank.toLocaleString("en-IN")}</span></div>; }
    let r = owned.has(item.row.entryId) || contest.final_snapshot || !limited ? item.row : { ...item.row, payout: tierAmount(tiers, item.row.rank) ?? 0 };
    const stored = contest.entries.find((entry) => entry.id === r.entryId);
    if (!stored) return null;
    const e = indnzFirstEntry(contest, results, stored, userId);
    const className = `reference-leader-row ${owned.has(e.id) || indnzFirstHighlight(contest, results, e.id, userId) ? "bg-result-highlight" : ""}`;
    const sample = isWinningReferenceEntry(e);
    const refTiers = sample && (r.payout === null || r.payout === undefined) && r.rank ? ownerReferenceTiers(contest) : null;
    if (refTiers && r.rank) r = { ...r, payout: tierAmount(refTiers, r.rank) ?? null };
    const content = <><img src={avatar.url} alt="" className="h-9 w-8 object-contain" /><div className="min-w-0"><p className={contest.id === BHWASW22_OWNER.id ? "flex min-w-0 items-center text-[14px]" : "truncate text-[14px]"}>{contest.id === BHWASW22_OWNER.id ? <span className="min-w-0 truncate">{e.user}</span> : e.user} <span className="ml-1 shrink-0 rounded-sm bg-paper-box px-1 text-[11px] text-ink-grey">{e.team}</span></p>{e.code && <p className="text-[12px]">({e.code})</p>}{winLine(r.payout)}</div><span className="text-right text-[14px] text-ink-grey">{r.points?.toLocaleString("en-IN") ?? "—"}</span><span className="text-right text-[14px]">{r.rank ? `#${r.rank.toLocaleString("en-IN")}` : "—"}</span></>;
    const row = !sample && (limited ? r.points !== null : canOpenTeam(r.rank, e.userId, userId)) ? <Link to="/team" search={{ c: contest.id, e: e.id }} className={className}>{content}</Link> : <div className={className}>{content}</div>;
    return <Fragment key={e.id}>{row}</Fragment>;
  })}{more && <Button variant="ghost" className="w-full text-ink-grey" onClick={() => setShown((n) => n + 100)}>Aur users dekho</Button>}</div>;
}
export function TopWinners({ contest, results }: { contest: Contest; results: ContestResult[] }) {
  results = referenceDisplayResults(contest, results);
  const winners = results.filter((r) => canOpenRankedTeam(r.rank)).sort((a, b) => (a.rank ?? Infinity) - (b.rank ?? Infinity)).slice(0, 3);
  if (!winners.length) return null;
  return <section className="reference-winners"><Sparkles className="mx-auto h-5 w-5 fill-brand-yellow text-brand-yellow" /><h2 className="mt-2 text-[14px] font-bold text-result-muted">TOP WINNERS IN THIS MATCH</h2><div className="reference-winner-grid">{winners.map((r) => { const e = contest.entries.find((e) => e.id === r.entryId); return e ? <div key={e.id} className="reference-winner"><img src={avatar.url} alt="" /><p className="truncate text-[12px]">{e.user}</p><p className="mt-2 truncate text-[14px] font-black text-result-green">{r.payout !== null ? r.payout >= 100000 ? `₹${+(r.payout / 100000).toFixed(2)} Lakhs` : `₹${r.payout.toLocaleString("en-IN")}` : `#${r.rank}`}</p><Link to="/team" search={{ c: contest.id, e: e.id }}>View Team</Link></div> : null; })}</div><Button asChild variant="outline" className="mt-3 h-8 border-ink-light bg-transparent px-5 text-[12px] font-bold"><Link to="/contest" search={{ c: contest.id }}>VIEW MORE <ChevronRight className="h-4 w-4" /></Link></Button></section>;
}
const lakhs = (n: number) => n >= 100000 ? `₹${(n / 100000).toFixed(2)} Lakhs` : `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
export function WinnersList({ contest, results }: { contest: Contest; results: ContestResult[] }) {
  results = referenceDisplayResults(contest, results);
  const refTiers = ownerReferenceTiers(contest);
  const winners = results.map((r) => { const e = contest.entries.find((x) => x.id === r.entryId); return refTiers && e && isWinningReferenceEntry(e) && (r.payout === null || r.payout === undefined) && r.rank ? { ...r, payout: tierAmount(refTiers, r.rank) ?? null } : r; }).filter((r) => (r.payout ?? 0) > 0).sort((a, b) => (a.rank ?? Infinity) - (b.rank ?? Infinity)).slice(0, contest.entries.some(isWinningReferenceEntry) ? winningBoardLimit(contest.entries, contest.private_testing, results.length) : 50);
  if (!winners.length) return null;
  return <section className="bg-paper">
    <Link to="/contest" search={{ c: contest.id }} className="mx-4 my-3 flex items-center gap-2 rounded-full border border-ink-light px-4 py-2.5 text-[12px] text-ink-grey"><Sparkles className="h-4 w-4 fill-brand-yellow text-brand-yellow" /><span className="flex-1">Top winners in this match</span><ChevronRight className="h-4 w-4" /></Link>
    <div className="grid grid-cols-[1fr_auto_56px] gap-3 border-b border-ink-light px-4 py-2 text-[12px] text-ink-grey"><span>Teams</span><span>Winnings</span><span className="text-right">Points</span></div>
    {winners.map((r, index) => { const e = contest.entries.find((x) => x.id === r.entryId); if (!e) return null;
      const sample = isWinningReferenceEntry(e);
        const content = <>
      <img src={avatar.url} alt="" className="h-9 w-8 object-contain" />
      <div className="min-w-0"><p className="truncate text-[13px] font-semibold">{e.user}{e.code ? ` (${e.code})` : ""} <span className="ml-1 rounded-sm bg-paper-box px-1 text-[11px] font-normal text-ink-grey">{e.team}</span></p><p className="text-[11px] text-ink-grey">Prize Pool {contest.prize}</p></div>
      <span className="text-[13px]">{lakhs(r.payout ?? 0)}</span>
      <span className="text-right text-[13px]">{r.points?.toLocaleString("en-IN") ?? "—"}</span>
    </>; const className = "grid grid-cols-[36px_1fr_auto_56px] items-center gap-3 border-b border-ink-light px-4 py-3";
      return <Fragment key={e.id}>{sample ? <div className={className}>{content}</div> : <Link to="/team" search={{ c: contest.id, e: e.id }} className={className}>{content}</Link>}</Fragment>; })}
  </section>;
}
