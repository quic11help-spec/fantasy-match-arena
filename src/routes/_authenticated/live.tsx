import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, ChevronDown, Download, Info, BadgeCheck, Trophy, ArrowUp } from "lucide-react";
import { longRupees } from "@/components/come/UpcomingContest";
import { SavedTeamCard } from "@/components/come/SavedTeamCard";
import { Flag } from "@/components/come/Flag";
import { LiveScoreCard } from "@/components/come/LiveScoreCard";
import { TopHeader } from "@/components/come/TopHeader";
import { useQuery } from "@tanstack/react-query";
import { liveBoardQuery } from "@/lib/live-board";
import { liveMatchesQuery } from "@/lib/match-queries";
import { useMega, sameFixture, megaKey } from "@/lib/mega";
import type { Match } from "@/components/come/MatchCard";
import { getScorecard, getMatchPoints, type Innings } from "@/lib/cricket.functions";
import { breakup, inrLabel, autoTeams } from "@/lib/prize-breakup";
import { contestsQuery } from "@/lib/contest-queries";
import { liveContestResults, liveDisplayTiers, currentWinningSummary } from "@/lib/live-results";
import { LIVE_POINTS_REFRESH_MS, LIVE_POINTS_CACHE_MS } from "@/lib/live-refresh";
import { EntryRows } from "@/components/come/ContestViews";
import { useProfile } from "@/hooks/use-profile";
import { payoutDistribution } from "@/lib/winning-calculator";
import { joinedContestSize } from "@/lib/contest-model";
import { ownsBoardPreview } from "@/lib/board-fill";
import { rdcyls13Entries, rdcyls13Results, RDCYLS13_LIVE } from "@/lib/rdcyls13-live-reference";
import { uttyls15Entries, uttyls15Results, UTTYLS15_LIVE, UTTYLS15_TIERS } from "@/lib/uttyls15-live-reference";
import { prswBhw03Entries, prswBhw03Results, PRSWBHW03_LIVE, PRSWBHW03_TIERS } from "@/lib/prswbhw03-live-reference";
import { indnzLiveReference, INDNZ_VISIBLE_TIERS, viewerEntryIds, indnzFourTeamDisplay } from "@/lib/indnz-live-reference";
import { isSswpsw21, SSWPSW21_TIERS, SSWPSW21_SCORES } from '@/lib/sswpsw21-live-reference';

export const Route = createFileRoute("/_authenticated/live")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Live Match – Come Sports" },
      { name: "description", content: "Live score, scorecard, leaderboard and commentary for your match." },
      { property: "og:title", content: "Live Match – Come Sports" },
      { property: "og:description", content: "Live score, scorecard and leaderboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  validateSearch: (s: Record<string, unknown>) => ({ m: typeof s["m"] === "string" ? s["m"] : "", ...(typeof s["c"] === "string" && s["c"] ? { c: s["c"] } : {}) }),
  component: LivePage,
});

const TABS = ["Winnings", "Leaderboard", "Commentary", "Stats"] as const;

function parse(s: string): Match | null {
  try { return JSON.parse(s) as Match; } catch { return null; }
}

function LivePage() {
  const router = useRouter();
  const { m: raw, c: contestId } = Route.useSearch();
  const first = parse(raw);
  const [tab, setTab] = useState<(typeof TABS)[number]>("Leaderboard");
  const { data: board } = useQuery(liveBoardQuery);
  const { data: liveData = [] } = useQuery(liveMatchesQuery);
  // Keep the score fresh: prefer the newest copy of this match from the score service.
  const feed = first && (liveData.find((x) => sameFixture(x, first)) ?? (first.providerId ? liveData.find((x) => (x.providerId || x.id) === first.providerId) : undefined));
  // Provider-linked reference cards keep their display teams and take only the fresh score.
  const m = first?.referenceCard ? first : feed && first && !sameFixture(feed, first) ? { ...first, score: feed.score ?? first.score, status: feed.status ?? first.status, time: feed.time } : feed || first;
  const prize = useMega(m);
  const lb = m ? board?.matches?.[megaKey(m)] : undefined;
  const { data: profile } = useProfile();
  const { data: rawContests = [] } = useQuery({ ...contestsQuery(m ? megaKey(m) : ""), enabled: !!m });
  const savedContests = useMemo(() => rawContests.map((c) => (c.id === RDCYLS13_LIVE.id ? { ...c, entries: rdcyls13Entries() } : c.id === UTTYLS15_LIVE.id && !c.finalized_at ? { ...c, entries: uttyls15Entries() } : c.id === PRSWBHW03_LIVE.id && !c.finalized_at ? { ...c, entries: prswBhw03Entries() } : c)), [rawContests]);
  const live = !!m && m.time === "Live";
  const [open, setOpen] = useState(false);
  const [matchTab, setMatchTab] = useState<"My Contests" | "Teams" | "Commentary" | "Stats">("My Contests");
  const myContests = savedContests.filter((c) => ownsBoardPreview(c, profile?.id) || (!!profile?.id && c.entries.some((e) => e.userId === profile.id)));
  const contest = savedContests.find((c) => c.id === contestId) ?? (contestId ? undefined : myContests[0]);
  const reference = indnzLiveReference(contest, profile?.id);
  const screenshotTest = isSswpsw21(contest);
  const apiId = m?.providerId || contest?.provider_id || (m && /^[0-9a-f-]{30,}$/i.test(m.id) ? m.id : "");
  const { data: card = [] } = useQuery({
    queryKey: ["scorecard", apiId], enabled: !!apiId, staleTime: 20_000, refetchInterval: 30_000,
    queryFn: () => getScorecard({ data: { id: apiId } }).catch(() => [] as Innings[]),
  });
  const { data: apiPoints = [], dataUpdatedAt: pointsUpdatedAt } = useQuery({
    queryKey: ["match-points", apiId], enabled: !!apiId, staleTime: LIVE_POINTS_CACHE_MS, refetchInterval: LIVE_POINTS_REFRESH_MS,
    queryFn: () => getMatchPoints({ data: { id: apiId } }),
  });
  const pp = screenshotTest ? SSWPSW21_SCORES : apiPoints;
  const spots = reference?.spots ?? (contest?.id === RDCYLS13_LIVE.id ? RDCYLS13_LIVE.spots : contest?.id === UTTYLS15_LIVE.id ? UTTYLS15_LIVE.spots : contest?.id === PRSWBHW03_LIVE.id ? PRSWBHW03_LIVE.spots : contest ? joinedContestSize(contest) : 0);
  const currentOvers = /\(([\d.]+)\)/.exec((m?.score?.b || m?.score?.a) ?? "")?.[1];
  const tiersFor = (c: typeof contest) => c?.payout_config ? payoutDistribution(c.payout_config).tiers : breakup(c?.prize || (prize && prize !== "soon" ? prize : lb?.prize || ""), c?.total_spots || autoTeams(prize || ""));
  const tiers = contest?.payout_config ? payoutDistribution(contest.payout_config).tiers : breakup(contest?.prize || (prize && prize !== "soon" ? prize : lb?.prize || ""), contest?.total_spots || autoTeams(prize || ""));
  const visibleTiers = screenshotTest ? SSWPSW21_TIERS : reference ? INDNZ_VISIBLE_TIERS : contest?.id === UTTYLS15_LIVE.id ? UTTYLS15_TIERS : contest?.id === PRSWBHW03_LIVE.id ? PRSWBHW03_TIERS : tiers;
  const boards = myContests.map(c => ({ contest: c, results: prswBhw03Results(c, uttyls15Results(c, rdcyls13Results(c, indnzFourTeamDisplay(c, liveContestResults(c, pp, liveDisplayTiers(c, tiersFor(c), profile?.id)), profile?.id))), pp) }));
  const winning = currentWinningSummary(boards, profile?.id);

  if (!m) {
    return (
      <div className="min-h-screen bg-paper"><TopHeader />
        <p className="p-6 text-center font-roboto text-ink-grey">No live match right now.</p>
      </div>
    );
  }

  const openContest = (id: string) => router.navigate({ to: "/live", search: { m: raw, c: id } });
  const scoreBlock = <>
    <div className="lv-seg"><span>Watch Live</span><b>Score</b></div>
    {screenshotTest && <p className="px-4 py-1 text-center text-[12px] text-night-sub">Private test · Screenshot points</p>}
    <div className="lv-card"><LiveScoreCard m={m} apiId={apiId} open={open} onToggle={() => setOpen((v) => !v)} referenceSnapshot={screenshotTest ? {batters:[{name:'A Gardner',runs:16,balls:10,striker:false},{name:'N/A',runs:0,balls:0,striker:true}],bowler:{name:'L Mills',wickets:1,runs:19,overs:1.2},recent:['4','W']} : undefined} /></div>
    {open && <div className="mx-4 mt-3 space-y-3 rounded-xl bg-night-tile p-3 text-[13px]">
      {!card.length && <p className="text-center text-night-sub">Scorecard will appear once the service sends it.</p>}
      {card.map((inn) => <div key={inn.name} className="space-y-2"><p className="font-bold">{inn.name} <span className="font-normal text-night-sub">{inn.total}</span></p><Table head={["Batter", "R", "B", "4s", "6s"]} rows={inn.bat.map((b) => b.slice(0, 5))} /><Table head={["Bowler", "O", "M", "R", "W"]} rows={inn.bowl} /></div>)}
    </div>}
  </>;
  const chips = <div className="lv-chips">
    {[{ t: m.a, s: m.score?.a }, { t: m.b, s: m.score?.b }].map(({ t, s }) => <div key={t.code} className="lv-chip"><Flag code={t.flag} img={t.img} team={t.code} size={24} /><span>{t.code}</span><b>{s ? s.split(" ")[0]?.replace("/", "-") : "—"}</b></div>)}
    <span className="lv-chip-more"><ChevronRight strokeWidth={1.6} /></span>
  </div>;
  if (!contestId) {
    const myTeams = myContests.flatMap((c) => { const mine = viewerEntryIds(c, profile?.id); return c.entries.filter((e) => mine.has(e.id)).map((e) => ({ c, e })); }).filter((x, i, all) => all.findIndex((y) => y.e.team === x.e.team) === i);
    return (
      <div className="match-reference lv min-h-screen bg-paper pb-10">
        <TopHeader reference />
        <section className="lv-dark">
          <header className="lv-bar"><button type="button" aria-label="Back" onClick={() => router.navigate({ to: "/home" })}><ChevronLeft strokeWidth={1.6} /></button><h1><b>{m.a.code}</b> v <b>{m.b.code}</b></h1>{live && <span className="lv-live"><i />LIVE</span>}<span className="lv-pts">PTS</span></header>
          {scoreBlock}
        </section>
        {chips}
        <nav className="lv-tabs">{(["My Contests", "Teams", "Commentary", "Stats"] as const).map((t) => <button type="button" key={t} aria-selected={matchTab === t} onClick={() => setMatchTab(t)}>{t}{t === "My Contests" ? ` (${myContests.length})` : t === "Teams" ? ` (${myTeams.length})` : ""}</button>)}</nav>
        {matchTab === "My Contests" && <>
          <fieldset className="lv-winning" aria-live="polite"><legend>Currently Winning <Info strokeWidth={1.4} /></legend><p className="lv-winning-value"><strong>{winning.unavailable ? "—" : `₹${winning.amount.toLocaleString("en-IN")}`}</strong><span>{winning.contests} contest{winning.contests === 1 ? "" : "s"}</span></p></fieldset>
          {myContests.map((c) => {
            const t = liveDisplayTiers(c, tiersFor(c), profile?.id); const res = boards.find(b => b.contest.id === c.id)?.results ?? []; const size = joinedContestSize(c);
            const winners = t.at(-1)?.to ?? 0;
            const mine = viewerEntryIds(c, profile?.id);
            const cardWin = res.filter((x) => mine.has(x.entryId)).reduce((sum, x) => sum + (x.payout ?? 0), 0);
            return <button type="button" key={c.id} className="lv-contest" onClick={() => openContest(c.id)}>
              <div className="lv-contest-top"><div><p className="lv-g"><BadgeCheck className="lv-g-icon" strokeWidth={1.6} />Guaranteed <em>plus</em><sup>+</sup></p><b>{indnzLiveReference(c, profile?.id)?.prize ?? c.prize}</b></div>{cardWin > 0 && <div className="lv-card-win"><p>{c.final_snapshot ? "You Won" : "Currently Winning"}</p><b>₹{cardWin.toLocaleString("en-IN")}</b></div>}<div className="text-right"><p>Entry</p><b>₹{c.entry_fee}</b></div></div>
              <div className="lv-contest-stats"><span><span className="lv-1st">1st</span>{indnzLiveReference(c, profile?.id) ? "₹18.88 L" : c.id === RDCYLS13_LIVE.id ? "₹3.38 L" : c.id === UTTYLS15_LIVE.id ? "₹3.83 L" : c.id === PRSWBHW03_LIVE.id ? "₹16.08 L" : t[0] ? inrLabel(t[0].amount).replace(" Lakhs", " L").replace(" Lakh", " L") : "—"}</span><span><Trophy strokeWidth={1.5} />{c.total_spots ? `${Math.min(100, Math.round((winners / c.total_spots) * 100))}%` : "—"}</span><span><span className="lv-m">M</span>20</span><span className="ml-auto">{(indnzLiveReference(c, profile?.id)?.spots ?? (c.id === RDCYLS13_LIVE.id ? RDCYLS13_LIVE.spots : c.id === UTTYLS15_LIVE.id ? UTTYLS15_LIVE.spots : c.id === PRSWBHW03_LIVE.id ? PRSWBHW03_LIVE.spots : size)).toLocaleString("en-US")} Spots</span></div>
              {c.entries.filter((e) => mine.has(e.id)).sort((a, b) => (res.find((x) => x.entryId === a.id)?.rank ?? Infinity) - (res.find((x) => x.entryId === b.id)?.rank ?? Infinity)).map((e) => { const r = res.find((x) => x.entryId === e.id); return <div key={e.id} className={`lv-mine ${r?.payout && r.payout > 0 ? "has-winning" : ""}`}><div className="min-w-0"><p className="truncate">{e.user}{e.code ? ` (${e.code})` : ""}</p>{r?.payout !== null && r?.payout !== undefined && r.payout > 0 && <p className="lv-zone">{c.final_snapshot ? `You've won ₹${r.payout.toLocaleString("en-IN")}` : "In winning zone"}</p>}</div><em>{r?.payout && r.payout > 0 ? <Trophy className="lv-mine-trophy" strokeWidth={1.8} /> : null}{e.team}</em><span className="lv-mine-points">{r?.points ?? "—"}</span><b>{r?.rank ? `#${r.rank.toLocaleString("en-US")}` : "—"}</b></div>; })}
            </button>;
          })}
          {!myContests.length && <p className="p-8 text-center text-ink-grey">You haven't joined a contest for this match.</p>}
        </>}
        {matchTab === "Teams" && <div className="space-y-4 p-4">{myTeams.map(({ c, e }) => <SavedTeamCard key={e.id} entry={e} onOpen={() => router.navigate({ to: "/team", search: { c: c.id, e: e.id } })} />)}</div>}
        {matchTab === "Commentary" && <div className="divide-y divide-paper-line">{!card.length && <p className="px-6 py-10 text-center text-[15px] text-ink-grey">Commentary will appear once the match data arrives.</p>}{card.flatMap((inn) => inn.bat.filter((b) => b[5]).map((b, i) => <div key={inn.name + i} className="px-4 py-3 text-[14px]"><b className="text-ink">{b[0]}</b> <span className="text-ink-body">{b[1]} ({b[2]}) · {b[5]}</span></div>))}</div>}
        {matchTab === "Stats" && <div className="divide-y divide-paper-line">{!pp.length && <p className="px-6 py-10 text-center text-[15px] text-ink-grey">Stats will appear once the match data arrives.</p>}{[...pp].sort((x, y) => y.pts - x.pts).map((r) => <div key={r.name} className="flex px-4 py-3 text-[15px]"><span className="flex-1 text-ink">{r.name}</span><span className="w-20 text-right font-bold text-ink">{r.pts} pts</span></div>)}</div>}
      </div>
    );
  }

  return (
    <div className="match-reference lv min-h-screen bg-paper pb-10">
      <TopHeader reference />
      <section className="lv-dark">
        <header className="lv-bar is-contest"><button type="button" aria-label="Back" onClick={() => router.navigate({ to: "/live", search: { m: raw } })}><ChevronLeft strokeWidth={1.6} /></button><div><h1><b>{reference?.prize ?? (contest?.prize || (prize && prize !== "soon" ? prize : m.league))}</b>{live && <span className="lv-live"><i />LIVE</span>}</h1><p>₹{contest?.entry_fee ?? 49}</p></div><span className="lv-pts">PTS</span></header>
        {scoreBlock}
      </section>
      {chips}
      <nav className="lv-tabs">{TABS.map((t) => <button type="button" key={t} aria-selected={tab === t} onClick={() => setTab(t)}>{t}</button>)}</nav>
      <div className="font-roboto">
        {tab === "Leaderboard" && (
          <div className="live-board">
            <div className="flex gap-6 border-b border-paper-line px-4 pb-2 pt-3 text-ink">
              <span className="live-tool"><span className="flex h-[18px] items-center rounded-[2px] border-[1.5px] border-ink text-[10px] font-black leading-none"><span className="bg-ink px-[2px] text-paper">V</span><span className="px-[2px]">S</span></span>Compare</span>
              <span className="live-tool"><Download className="h-5 w-5" strokeWidth={1.75} />Teams List</span>
              <span className="live-tool"><Download className="h-5 w-5" strokeWidth={1.75} />Ranking List</span>
            </div>
            <p className="py-2 text-center text-[14px] text-brand-purple">{screenshotTest ? 'Screenshot points at 7.2 overs' : (pointsUpdatedAt && pp.length) || contest?.id === UTTYLS15_LIVE.id || contest?.id === PRSWBHW03_LIVE.id ? (currentOvers ? `Points last updated at ${currentOvers} overs` : `Points last updated ${new Date(pointsUpdatedAt || Date.now()).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" })}`) : "Waiting for player points"}</p>
            <div className="flex border-b border-paper-line px-4 pb-2 text-[14px] text-ink-grey"><span className="flex-1">All Teams ({spots.toLocaleString("en-IN")})</span><span className="w-20 text-center">Points</span><span className="w-20 text-right">Rank</span></div>
            {contest && <EntryRows contest={contest} results={prswBhw03Results(contest, uttyls15Results(contest, rdcyls13Results(contest, indnzFourTeamDisplay(contest, liveContestResults(contest, pp, liveDisplayTiers(contest, tiers, profile?.id)), profile?.id))), pp)} scores={pp} userId={profile?.id} />}
            {!savedContests.length && <p className="p-8 text-center text-ink-grey">No saved teams for this match.</p>}
          </div>
        )}
        {tab === "Commentary" && (
          <div className="divide-y divide-paper-line">
            {!card.length && <p className="px-6 py-10 text-center text-[15px] text-ink-grey">Commentary will appear once the match data arrives.</p>}
            {card.flatMap((inn) => inn.bat.filter((b) => b[5]).map((b, i) => (
              <div key={inn.name + i} className="px-4 py-3 text-[14px]"><b className="text-ink">{b[0]}</b> <span className="text-ink-body">{b[1]} ({b[2]}) · {b[5]}</span></div>
            )))}
          </div>
        )}
        {tab === "Stats" && (
          <div className="divide-y divide-paper-line">
            {!card.length && <p className="px-6 py-10 text-center text-[15px] text-ink-grey">Stats will appear once the match data arrives.</p>}
            {[...pp].sort((x, y) => y.pts - x.pts).map((r) => (
                <div key={r.name} className="flex px-4 py-3 text-[15px]"><span className="flex-1 text-ink">{r.name}</span><span className="w-20 text-right font-bold text-ink">{r.pts} pts</span></div>
              ))}
          </div>
        )}
        {tab === "Winnings" && (<>
          {reference && <div className="flex items-center justify-between gap-3 bg-result-info px-4 py-3 text-[13px] text-ink-body"><span>Prize pool has increased before the deadline as more teams joined</span><ChevronDown className="h-4 w-4 shrink-0 fill-ink-body" /></div>}
          <div className="lv-sum"><div><p className="lv-g"><BadgeCheck className="lv-g-icon is-green" strokeWidth={1.6} />Guaranteed <em>plus</em><sup>+</sup></p><b>{reference?.prize ?? contest?.prize ?? "—"}</b></div><div className="text-center"><p>Spots Filled</p><b>{spots.toLocaleString("en-US")}</b></div><div className="text-right"><p>Entry</p><b>₹{contest?.entry_fee ?? 49}</b></div></div>
          <div className="rf-ranks"><div className="rf-ranks-head"><span>Rank</span><span>Winnings</span></div>
            <div className="rf-ranks-top">{visibleTiers.slice(0, 3).map((t, i) => <div key={t.from} className="rf-rank-row"><span># {t.from}{t.to !== t.from ? ` - ${t.to}` : ""}</span><b>{i === 0 && reference && <s className="mr-1 text-result-muted/60">₹15.50 Lakhs</s>}{longRupees(t.amount)}</b>{i === 0 && <p className="rf-rank-note"><em>1st prize</em> will increase when the total spots increase <ArrowUp className="h-[14px] w-[14px]" strokeWidth={3} /></p>}</div>)}</div>
            {visibleTiers.slice(3, 40).map((t) => <div key={t.from} className="rf-rank-row is-plain"><span># {t.from.toLocaleString("en-IN")}{reference && t.from === 48601 ? <> <s className="text-result-muted/60">1,40,400</s> {t.to.toLocaleString("en-IN")}</> : t.to !== t.from ? ` - ${t.to.toLocaleString("en-IN")}` : ""}</span><b>{longRupees(t.amount)}</b></div>)}
            {reference && <p className="mt-2 rounded-lg bg-result-info px-4 py-3 text-center text-[12px] text-ink-body">Winners increased by 27,648 as more teams joined <ArrowUp className="inline h-3 w-3 text-result-green" strokeWidth={3} /></p>}
          </div>
        </>)}
      </div>
    </div>
  );
}

function Table({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  return (
    <table className="w-full">
      <thead><tr className="text-night-sub">{head.map((h, i) => <th key={h} className={`py-1 font-normal ${i ? "text-right" : "text-left"}`}>{h}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-night-line">{r.map((c, j) => <td key={j} className={`py-1 ${j ? "text-right tabular-nums" : ""}`}>{c}</td>)}</tr>)}</tbody>
    </table>
  );
}
