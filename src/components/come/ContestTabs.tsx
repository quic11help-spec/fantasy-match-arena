import { referenceBaseId } from '@/lib/reference-base-id';
import { SSWMSW26_IDS, SSWMSW26_A } from '@/lib/sswmsw26-reference';
import { ASWSTW26_OWNER } from '@/lib/aswstw26-owner-reference';
import { MRWBHW25_OWNER } from '@/lib/mrwbhw25-owner-reference';
import { MRWBHW01_OWNER } from '@/lib/mrwbhw01-owner-reference';
import { ENGAUS02_OWNER } from '@/lib/engaus02-owner-reference';
import { ADKRDV02_OWNER } from '@/lib/adkrdv02-owner-reference';
import { GGMIE24_OWNER } from '@/lib/ggmie24-owner-reference';
import { ENGAUS24_OWNER, ENGAUS24_RANK2 } from '@/lib/engaus24-owner-reference';
import { ENGAUS27_OWNER, ENGAUS27_IDS } from '@/lib/engaus27-owner-reference';
import { DVSW24_OWNER, DVSW24_RANK2 } from '@/lib/dvsw24-owner-reference';
import { PAKWSLW23_OWNER } from '@/lib/pakwslw23-owner-reference';
import { INDAPKS23_OWNER } from '@/lib/indapks23-owner-reference';
import { BHWASW22_OWNER } from '@/lib/bhwasw22-owner-reference';
import { DVMIE22_OWNER } from '@/lib/dvmie22-owner-reference';
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Info, BadgeCheck, ChevronDown, ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PlayerPortrait } from "@/components/come/TeamPitch";
import dreamShield from "@/assets/dream-team-shield.png.asset.json";
import { getScorecard } from "@/lib/cricket.functions";
import { breakup, autoTeams, inrLabel } from "@/lib/prize-breakup";
import { payoutDistribution, payoutAtRank } from "@/lib/winning-calculator";
import { ownerReferenceTiers } from "@/lib/owner-rank-reference";
import { AUSENG21_OWNER } from '@/lib/auseng21-owner-reference';
import { completedStatsPresentation } from '@/lib/completed-reference-team';
import { OWNER_INDNZ_REFERENCE } from "@/lib/owner-indnz-reference";
import { shortName, isWomenMatch, type Contest, type ContestEntry, type ContestPlayer, type PlayerScore } from "@/lib/contest-model";

const pct = (n: number, d: number) => `${d ? ((n / d) * 100).toFixed(2) : "0.00"}%`;

export function WinningsTab({ contest }: { contest: Contest }) {
  const spots = contest.payout_config?.totalTeams ?? contest.final_snapshot?.simulation?.fieldSize ?? (contest.total_spots || Math.max(autoTeams(contest.prize), contest.entries.length));
  const tiers = ownerReferenceTiers(contest) ?? (contest.payout_config ? payoutDistribution(contest.payout_config).tiers : breakup(contest.prize, spots, contest.final_snapshot?.simulation?.firstPrize));
  const rest = tiers.filter((t) => t.to > 3).map((t) => ({ ...t, from: Math.max(4, t.from) }));
  const amountLabel = (amount: number) => referenceBaseId(contest) === ADKRDV02_OWNER.id && amount === ADKRDV02_OWNER.winning ? ADKRDV02_OWNER.winningLabel : referenceBaseId(contest) === ENGAUS02_OWNER.id && amount === ENGAUS02_OWNER.winning ? ENGAUS02_OWNER.winningLabel : contest.id === MRWBHW01_OWNER.id && amount === MRWBHW01_OWNER.winning ? MRWBHW01_OWNER.winningLabel : ENGAUS27_IDS.has(contest.id) && amount === ENGAUS27_OWNER.winning ? ENGAUS27_OWNER.winningLabel : SSWMSW26_IDS.has(contest.id) && amount === SSWMSW26_A.winning ? SSWMSW26_A.winningLabel : contest.id === ASWSTW26_OWNER.id && amount === ASWSTW26_OWNER.winning ? ASWSTW26_OWNER.winningLabel : contest.id === MRWBHW25_OWNER.id && amount === MRWBHW25_OWNER.winning ? MRWBHW25_OWNER.winningLabel : contest.id === GGMIE24_OWNER.id && amount === GGMIE24_OWNER.winning ? GGMIE24_OWNER.winningLabel : [ENGAUS24_OWNER.id,ENGAUS24_RANK2.id].includes(contest.id) && amount === ENGAUS24_OWNER.winning ? ENGAUS24_OWNER.winningLabel : contest.id === ENGAUS24_RANK2.id && amount === ENGAUS24_RANK2.winning ? ENGAUS24_RANK2.winningLabel : [DVSW24_OWNER.id,DVSW24_RANK2.id].includes(contest.id) && amount === DVSW24_OWNER.winning ? DVSW24_OWNER.winningLabel : contest.id === DVSW24_RANK2.id && amount === DVSW24_RANK2.winning ? DVSW24_RANK2.winningLabel : contest.id === PAKWSLW23_OWNER.id && amount === PAKWSLW23_OWNER.winning ? PAKWSLW23_OWNER.winningLabel : contest.id === INDAPKS23_OWNER.id && amount === INDAPKS23_OWNER.winning ? INDAPKS23_OWNER.winningLabel : contest.id === BHWASW22_OWNER.id && amount === BHWASW22_OWNER.winning ? BHWASW22_OWNER.winningLabel : contest.id === DVMIE22_OWNER.id && amount === DVMIE22_OWNER.winning ? '₹5.22 Lakhs' : contest.id === AUSENG21_OWNER.id && amount === AUSENG21_OWNER.winning ? AUSENG21_OWNER.winningLabel : contest.id === OWNER_INDNZ_REFERENCE.id && amount === OWNER_INDNZ_REFERENCE.first ? "₹18.88 Lakhs" : amount >= 100000 ? inrLabel(amount) : `₹${amount.toLocaleString("en-IN")}`;
  const grown = tiers as { from: number; to: number; amount: number; wasAmount?: number; wasTo?: number }[];
  const firstWas = grown.find((t) => t.from === 1)?.wasAmount;
  const lastGrowth = [...grown].reverse().find((t) => t.wasTo);
  const morePlaces = lastGrowth?.wasTo ? lastGrowth.to - lastGrowth.wasTo : 0;
  return <div>
    {(firstWas || morePlaces > 0) && <div className="flex items-center justify-between gap-3 bg-result-info px-4 py-3 text-[13px] text-ink-body"><span>Prize pool has increased before the deadline as more teams joined</span><ChevronDown className="h-4 w-4 shrink-0 fill-ink-body" /></div>}
    <div className="grid grid-cols-[1.4fr_1fr_auto] items-start gap-3 border-b border-paper-line px-4 py-3 text-[12px] text-result-muted">
      <div><p className="flex items-center gap-1"><BadgeCheck className="h-4 w-4 fill-result-green text-paper" />{contest.title} <i className="font-bold">plus⁺</i></p><p className="mt-2 text-[16px] font-bold">{contest.prize}</p></div>
      <div><p>Spots Filled</p><p className="mt-2 text-[16px] font-bold">{spots.toLocaleString("en-IN")}</p></div>
      <div className="text-right"><p>Entry</p><p className="mt-2 text-[16px] font-bold">₹{contest.payout_config?.entryFee ?? contest.entry_fee}</p></div>
    </div>
    <div className="px-5 pb-4 pt-3"><div className="flex justify-between px-4 pb-3 text-[12px] text-ink-grey"><span>Rank</span><span>Winnings</span></div>
    <div className="rounded-lg bg-result-info px-4">{[1, 2, 3].filter((rank) => rank <= spots).map((rank) => <div key={rank} className="flex flex-wrap items-center justify-between border-b border-paper-seg py-[13px] text-[15px] font-bold text-result-muted last:border-b-0"><span># {rank}</span><span className="text-ink-body">{rank === 1 && firstWas ? <s className="mr-1 font-bold text-result-muted/60">{amountLabel(firstWas)}</s> : null}{amountLabel(payoutAtRank(tiers, rank))}</span>{rank === 1 && firstWas ? <p className="basis-full pt-2 text-center text-[12px] font-normal text-result-muted"><em className="not-italic text-result-green">1st prize</em> will increase when the total spots increase <ArrowUp className="inline h-3 w-3 text-result-green" strokeWidth={3} /></p> : null}</div>)}</div>
    {rest.map((t) => <div key={t.from} className="flex items-center justify-between border-b border-paper-seg px-4 py-[13px] text-[15px] text-result-muted">
    <span># {t.from === t.to ? t.from.toLocaleString("en-IN") : (t as { wasTo?: number }).wasTo ? <>{t.from.toLocaleString("en-IN")} <s className="text-result-muted/60">{(t as { wasTo?: number }).wasTo!.toLocaleString("en-IN")}</s> {t.to.toLocaleString("en-IN")}</> : `${t.from.toLocaleString("en-IN")} - ${t.to.toLocaleString("en-IN")}`}</span>
    <span className="font-medium">{amountLabel(t.amount)}</span>
  </div>)}
    {morePlaces > 0 && <p className="mt-2 rounded-lg bg-result-info px-4 py-3 text-center text-[13px] text-ink-body">Winners increased by {morePlaces.toLocaleString("en-IN")} as more teams joined <ArrowUp className="inline h-3 w-3 text-result-green" strokeWidth={3} /></p>}</div></div>;
}

type Row = { player: ContestPlayer; pts: number | null; sel: number; c: number; vc: number };
export function StatsTab({ contest, scores: storedScores, dreamIds: storedDreamIds, mine: storedMine }: { contest: Contest; scores: PlayerScore[]; dreamIds: string[]; mine?: ContestEntry | undefined }) {
  const [by, setBy] = useState<"contest" | "match">("match");
  const { entries, scores, dreamIds, mine } = completedStatsPresentation(contest, storedScores, storedDreamIds, storedMine);
  const women = isWomenMatch(contest.match);
  const map = new Map<string, Row>();
  for (const e of entries) for (const p of e.players) {
    const r = map.get(p.name) ?? { player: p, pts: scores.find((s) => s.name === p.name)?.pts ?? null, sel: 0, c: 0, vc: 0 };
    r.sel += 1; if (e.captain === p.id) r.c += 1; if (e.viceCaptain === p.id) r.vc += 1;
    map.set(p.name, r);
  }
  if (by === "match") for (const s of scores) if (!map.has(s.name)) map.set(s.name, { player: { id: s.name, name: s.name }, pts: s.pts, sel: 0, c: 0, vc: 0 });
  const rows = [...map.values()].sort((a, b) => (b.pts ?? -Infinity) - (a.pts ?? -Infinity));
  const n = contest.entries.length;
  return <div>
    <div className="flex items-center justify-between px-4 py-3">
      <div className="flex rounded-lg border border-paper-line bg-paper-box p-0.5">{(["contest", "match"] as const).map((k) => <Button key={k} variant="ghost" onClick={() => setBy(k)} className={`h-8 rounded-md px-4 text-[13px] font-bold ${by === k ? "bg-ink text-paper hover:bg-ink hover:text-paper" : "text-ink-body"}`}>{k === "contest" ? "By Contest" : "By Match"}</Button>)}</div>
      {mine && <span className="pr-2 text-[14px] text-ink-body">Highlight {mine.team}</span>}
    </div>
    <div className="no-scrollbar overflow-x-auto border-t border-paper-line">
      <table className="w-max min-w-full border-collapse text-[13px]">
        <thead><tr className="h-10 border-b border-paper-line text-left"><th className="sticky left-0 z-10 w-[180px] border-r border-paper-line bg-paper px-4 font-medium text-ink-grey">PLAYERS</th><th className="px-3 text-center font-bold text-ink">POINTS ↓</th><th className="px-3 text-center font-medium text-ink-grey">% SEL BY</th><th className="px-3 text-center font-medium text-ink-grey">% C BY</th><th className="px-3 pr-4 text-center font-medium text-ink-grey">% VC BY</th></tr></thead>
        <tbody>{rows.map((r) => {
          const inMine = !!mine?.players.some((p) => p.name === r.player.name);
          const mp = mine?.players.find((p) => p.name === r.player.name);
          const badge = mp && mine ? (mine.captain === mp.id ? "C" : mine.viceCaptain === mp.id ? "VC" : "") : "";
          const bg = inMine ? "bg-result-highlight" : "bg-paper";
          return <tr key={r.player.name} className={`h-[47px] border-b border-paper-line ${bg}`}>
            <td className={`sticky left-0 z-10 border-r border-paper-line ${bg} py-0 pl-1.5 pr-2`}><div className="flex items-center gap-2">
              <span className="stats-player-portrait"><PlayerPortrait player={r.player} women={women} />{dreamIds.includes(r.player.id) && <img className="stats-dt" src={dreamShield.url} alt="DT" title="In Dream Team" />}</span>
              <div className="min-w-0"><p className="flex items-center gap-1 truncate text-[13px] text-ink">{badge && <span className="grid h-[15px] w-[15px] shrink-0 place-items-center rounded-full border border-ink text-[8px]">{badge}</span>}{shortName(r.player.name)}</p><p className="truncate text-[11px] text-ink-grey">{[r.player.side, r.player.role].filter(Boolean).join("- ") || "—"}</p></div>
            </div></td>
            <td className="px-3 text-center text-ink">{r.pts ?? "—"}</td><td className="px-3 text-center text-ink-grey">{pct(r.sel, n)}</td><td className="px-3 text-center text-ink-grey">{pct(r.c, n)}</td><td className="px-3 pr-4 text-center text-ink-grey">{pct(r.vc, n)}</td>
          </tr>;
        })}</tbody>
      </table>
    </div>
  </div>;
}

export function CommentaryTab({ contest, scores }: { contest: Contest; scores: PlayerScore[] }) {
  const id = contest.provider_id ?? "";
  const { data: card = [], isPending } = useQuery({ queryKey: ["scorecard", id], enabled: !!id, staleTime: 120_000, queryFn: () => getScorecard({ data: { id } }) });
  const women = isWomenMatch(contest.match);
  const pts = (name: string) => scores.find((s) => s.name === name)?.pts;
  if (id && isPending) return <p className="p-8 text-center text-ink-grey">Loading commentary…</p>;
  if (!card.length) return <p className="p-8 text-center text-ink-grey">Commentary is not available for this match yet.</p>;
  return <div>{[...card].reverse().map((inn) => {
    const outs = [...inn.bat].reverse().filter((b) => b[5] && !/not out|batting/i.test(String(b[5])));
    const bowler = (d: string) => d.match(/\bb\s+(.+)$/)?.[1]?.trim();
    return <section key={inn.name}>
      <header className="bg-paper-box px-6 py-3"><p className="text-[15px] font-bold text-ink">End of {inn.name.replace(/ Inning.*/i, "")} innings</p><p className="mt-0.5 text-[12px] text-ink-grey">{inn.total}</p></header>
      {outs.map((b) => { const d = String(b[5]); const bw = bowler(d); const who = bw ?? String(b[0]); const p = pts(who); return <div key={String(b[0])} className="flex gap-4 border-b-[10px] border-paper-box px-6 py-3">
        <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-red text-[10px] font-bold text-night-text">W</span>
        <div className="min-w-0 flex-1"><p className="text-[13px] leading-5 text-ink">{bw ? `${bw} to ${b[0]}` : b[0]}, OUT! {d}. {b[0]} {b[1]} ({b[2]})</p>
          <div className="mt-2 flex items-center gap-3 rounded-lg bg-paper-box px-3 py-1.5"><span className="h-8 w-7 [&_img]:h-8 [&_img]:w-7 [&_img]:object-contain"><PlayerPortrait player={{ id: who, name: who }} women={women} /></span><span className="flex-1 truncate text-[13px] text-ink-body">{who}</span>{p !== undefined && <span className="flex items-center gap-1 text-[13px] text-ink"><Info className="h-3.5 w-3.5 text-ink-grey" />{p} pts</span>}</div>
        </div>
      </div>; })}
    </section>;
  })}</div>;
}
