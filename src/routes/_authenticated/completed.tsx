import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { breakup } from "@/lib/prize-breakup";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, Trophy, Share2, BadgeCheck } from "lucide-react";
import { TopHeader } from "@/components/come/TopHeader";
import { MatchResultHeader } from "@/components/come/MatchResultHeader";
import { TopWinners, WinnersList } from "@/components/come/ContestViews";
import { Button } from "@/components/ui/button";
import { megaKey } from "@/lib/mega";
import { contestsQuery } from "@/lib/contest-queries";
import { contestResults, shownResults, parseMatch, ROLES, displayPayouts, rupees, isWomenMatch, shortName } from "@/lib/contest-model";
import { PlayerPortrait } from "@/components/come/TeamPitch";
import { userIdQuery } from "@/lib/auth-queries";
import { completedReferenceTeam } from "@/lib/completed-reference-team";
import { warmMatchContests } from "@/lib/contest-queries";
import { SSW_REFERENCE } from "@/lib/ssw-reference";
import { contestStats } from "@/components/come/UpcomingContest";
import { firstPrizeAmount, firstPrizeLabel } from "@/lib/first-prize";
import pitch from "@/assets/pitch-grass.webp.asset.json";
import winnerArt from "@/assets/match-winner.webp.asset.json";
import empty from "@/assets/result-podium.webp.asset.json";

const TABS = [["contests", "My Contests"], ["teams", "Teams"], ["commentary", "Commentary"], ["winners", "Winners"]] as const;
type Tab = (typeof TABS)[number][0];

export const Route = createFileRoute("/_authenticated/completed")({
  staticData: { sitemap: false },
  head: () => ({ meta: [
    { title: "Completed Match – Come Sports" },
    { name: "description", content: "Final score, your contests, ranks and teams for a completed match." },
    { property: "og:title", content: "Completed Match – Come Sports" },
    { property: "og:description", content: "Final score, contests, ranks and teams." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  validateSearch: (s: Record<string, unknown>) => ({ m: typeof s["m"] === "string" ? s["m"] : "", tab: (["contests", "teams", "commentary", "winners"].includes(String(s["tab"])) ? s["tab"] : "contests") as Tab }),
  loaderDeps: ({ search }) => ({ m: search.m }),
  loader: async ({ context, deps }) => {
    const match = parseMatch(deps.m);
    if (match) { void warmMatchContests(context.queryClient, megaKey(match)).catch(() => {}); await context.queryClient.ensureQueryData(userIdQuery); }
  },
  errorComponent: () => <p className="p-8 text-center text-night-sub">Could not load match. Please try again.</p>,
  notFoundComponent: () => <p className="p-8 text-center text-night-sub">Match unavailable.</p>,
  component: CompletedPage,
});

function CompletedPage() {
  const { m: raw, tab } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const match = parseMatch(raw);
  const { data: user, isPending: userPending } = useQuery(userIdQuery);
  const { data: contests = [], isPending: contestsPending, isError } = useQuery({ ...contestsQuery(match ? megaKey(match) : ""), enabled: !!match });
  // Wait for both the signed-in user and contests; otherwise "mine" is briefly empty and the no-contest screen flashes on back navigation.
  const isPending = contestsPending || userPending;
  if (!match) return <div className="min-h-screen bg-paper"><TopHeader /><p className="p-8 text-center text-ink-grey">Match not found.</p></div>;
  const mine = contests.filter((c) => c.entries.some((e) => e.userId === user));
  const winText = match.won;
  const shown = (c: (typeof contests)[number]) => shownResults(c, c.final_snapshot?.points ?? [], { userId: user, amount: rupees(winText) });
  const myEntries = mine.flatMap((c) => c.entries.filter((e) => e.userId === user).map((e) => ({ c, e: completedReferenceTeam(c, e)?.entry ?? e }))).sort((a, b) => (shown(a.c).find((r) => r.entryId === a.e.id)?.rank ?? Infinity) - (shown(b.c).find((r) => r.entryId === b.e.id)?.rank ?? Infinity));
  const won = mine.reduce((sum, c) => sum + shown(c).filter((r) => c.entries.find((e) => e.id === r.entryId)?.userId === user).reduce((a, r) => a + (r.payout ?? 0), 0), 0);
  // Cards opened from My Matches/wins can carry a sample id and no score; the contest knows the real provider match, so let the header pull its scorecard.
  const baseMatch = match.status || !contests[0]?.match.status ? match : { ...match, status: contests[0].match.status };
  const headerMatch = baseMatch.score?.a || !contests[0]?.provider_id ? baseMatch : { ...baseMatch, providerId: contests[0].provider_id };
  return <div className="match-reference min-h-screen bg-paper pb-10 font-roboto">
    <TopHeader reference />
    <MatchResultHeader match={headerMatch} onBack={() => navigate({ to: "/home", replace: true })} />
    <nav className="reference-tabs no-scrollbar">
      {TABS.map(([key, label]) => <Button variant="ghost" aria-selected={tab === key} key={key} onClick={() => navigate({ search: (p) => ({ ...p, tab: key }), replace: true })} className={`shrink-0 border-b-[3px] py-3 text-[16px] font-bold ${tab === key ? "border-brand-red text-brand-red" : "border-transparent text-ink-grey"}`}>{label}{key === "contests" && mine.length ? ` (${mine.length})` : key === "teams" ? ` (${myEntries.length})` : ""}</Button>)}
    </nav>
    {isPending && (winText ? <div className="p-4"><section className="overflow-hidden rounded-xl border border-paper-line bg-paper px-4 py-3"><p className="text-[14px] text-ink-body">You have won!</p><p className="mt-0.5 text-[24px] font-black leading-8 text-result-green">{winText}</p></section></div> : <p className="p-8 text-center text-ink-grey">Loading…</p>)}
    {isError && <p className="p-8 text-center text-ink-grey">Could not load contests.</p>}
    {!isPending && !isError && tab === "contests" && (mine.length || winText ? <div className="space-y-3 p-4">
      {(won > 0 || winText) && <section className="overflow-hidden rounded-xl border border-paper-line bg-paper"><div className="relative flex items-center justify-between bg-gradient-to-r from-paper to-result-highlight-soft px-4 pb-[11px] pt-[9px]"><div className="relative z-10"><p className="text-[13px] leading-[18px] text-ink-body">You have won in {mine.length || 1} contests!</p><p className="text-[24px] font-black leading-8 text-result-green">{won > 0 ? `₹${won.toLocaleString("en-IN")}` : winText}</p>{mine[0] ? <Link to="/contest" search={{ c: mine[0].id }} className="relative z-10 mt-1 flex items-center text-[13px] font-bold leading-5 text-ink">View breakup <ChevronRight className="ml-1 h-4 w-4" /></Link> : <span className="mt-2 flex items-center text-[13px] text-ink-grey">Contest details unavailable</span>}</div><img src={winnerArt.url} alt="" className="pointer-events-none absolute right-0 top-0 h-full w-[150px] object-cover [mask-image:linear-gradient(to_right,transparent,#000_40%)]" /></div><p className="bg-result-otp px-4 py-[3px] text-[13px] leading-[18px] text-ink-body">Keep winnings safe. We never ask for OTP.</p></section>}
      {mine.map((c) => { const res = shown(c); const ownedResults = res.filter((r) => c.entries.find((e) => e.id === r.entryId)?.userId === user).sort((a, b) => (a.rank ?? Infinity) - (b.rank ?? Infinity)); const firstAmount = firstPrizeAmount(c); /* 1st-prize chip shows the prize ladder, not a tie-split payout */ return <Link key={c.id} to="/contest" search={{ c: c.id }} className="block overflow-hidden rounded-xl border border-paper-line">
        <div className="flex justify-between px-4 pb-[15px] pt-3 leading-[18px]"><div><p className="text-[12.5px] text-result-muted"><BadgeCheck className="mr-1 inline h-4 w-4 fill-result-muted text-paper" />{c.title} <i className="font-bold">plus⁺</i></p><p className="text-[12.5px] font-bold text-result-muted">{c.prize}</p></div><div className="text-right"><p className="text-[12.5px] text-result-muted">Entry</p><p className="text-[12.5px] font-bold text-result-muted">₹{c.entry_fee}</p></div></div>
        <div className="flex items-center gap-4 bg-result-info px-4 py-[7px] text-[13px] leading-[19px] text-ink-body"><span className="flex items-center gap-1"><span className="grid h-[15px] w-[15px] place-items-center rounded-full border border-ink-body text-[7px] italic leading-none">1st</span>{firstPrizeLabel(firstAmount)}</span><span className="flex items-center gap-1"><Trophy className="h-3 w-3" />{c.id === SSW_REFERENCE.id ? 100 : c.final_snapshot?.simulation ? Math.round((c.final_snapshot?.simulation ? (breakup(c.prize, c.total_spots, c.final_snapshot.simulation.firstPrize).at(-1)?.to ?? 0) : 0) / Math.max(1, c.total_spots) * 100) : contestStats(c)?.percent ?? 0}%</span><span className="flex items-center gap-1"><span className="grid h-[14px] w-[14px] place-items-center rounded-[3px] border border-ink-body text-[8px] leading-none">M</span>20</span><span className="ml-auto">{c.total_spots.toLocaleString("en-IN")} Spots</span></div>
        {ownedResults.map((me) => { const e = c.entries.find((x) => x.id === me.entryId); return e ? <div key={e.id} className="grid grid-cols-[minmax(0,1fr)_auto_64px_76px] items-center gap-2 border-b border-paper-seg bg-gradient-to-r from-result-highlight-soft to-paper px-4 py-2 last:border-b-0"><div className="min-w-0"><p className="truncate text-[15px] text-ink">{e.user}{e.code ? ` (${e.code})` : ""}</p>{me?.payout ? <p className="whitespace-nowrap text-[13px] font-medium text-result-green">You've won ₹{me.payout.toLocaleString("en-IN")}</p> : null}</div><span className="flex items-center gap-1 self-start rounded-full bg-result-badge px-2.5 py-0.5 text-[12px] text-ink"><Trophy className="h-3.5 w-3.5 text-result-green" />{e.team}</span><span className="self-start text-center text-[15px] text-ink-grey">{me?.points?.toLocaleString("en-IN") ?? "—"}</span><span className="self-start text-right text-[15px] text-ink">{me?.rank ? `#${me.rank.toLocaleString("en-IN")}` : "—"}</span></div> : null; })}
      </Link>; })}
      {contests[0] && <div className="-mx-4"><TopWinners contest={contests[0]} results={displayPayouts(contests[0], contestResults(contests[0], contests[0].final_snapshot?.points ?? []), { userId: user, amount: rupees(winText) })} /></div>}
    </div> : <Empty />)}
    {!isPending && !isError && tab === "teams" && <div className="space-y-4 p-4">{!myEntries.length && <p className="py-10 text-center text-ink-grey">No teams for this match.</p>}{myEntries.map(({ c, e }) => { const r = shown(c).find((x) => x.entryId === e.id); const cap = e.players.find((p) => p.id === e.captain); const vc = e.players.find((p) => p.id === e.viceCaptain); return <Link key={c.id + e.id} to="/team" search={{ c: c.id, e: e.id }} className="relative isolate block overflow-hidden rounded-lg border-[6px] border-paper text-night-text shadow-[var(--reference-shadow)]"><img src={pitch.url} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
      <div className="flex items-center justify-between bg-pitch-shade px-4 py-3"><b className="truncate text-[14px]">{e.user}{e.code ? ` (${e.code})` : ""} ({e.team})</b><Share2 className="h-5 w-5" /></div>
      <div className="flex items-center justify-between px-4 pt-3"><div><p>Points</p><p className="text-[32px] font-black">{r?.points ?? "—"}</p><p className="text-[13px]">Rank {r?.rank ? `#${r.rank.toLocaleString("en-IN")}` : "—"}</p></div>{[cap, vc].map((p, i) => p && <div key={p.id} className="relative flex w-24 flex-col items-center"><span className="absolute left-0 top-0 rounded-full border px-1 text-[11px]">{i ? "VC" : "C"}</span><div className="[&_img]:h-[54px] [&_img]:w-[54px] [&_img]:object-contain"><PlayerPortrait player={p} women={isWomenMatch(match)} /></div><span className="w-full truncate bg-night-chip px-1 text-center text-[12px]">{shortName(p.name)}</span></div>)}</div>
      <div className="mx-3 mb-3 mt-2 flex justify-between bg-pitch-shade px-4 py-2 text-[13px]">{ROLES.map((role) => <span key={role.key}>{role.key} <b>{e.players.filter((p) => p.role === role.key).length}</b></span>)}</div>
    </Link>; })}</div>}
    {!isPending && !isError && tab === "winners" && (contests[0] ? <WinnersList contest={contests[0]} results={displayPayouts(contests[0], contestResults(contests[0], contests[0].final_snapshot?.points ?? []), { userId: user, amount: rupees(winText) })} /> : <p className="p-8 text-center text-ink-grey">Winners will appear after results are final.</p>)}
    {tab === "commentary" && <p className="p-8 text-center text-ink-grey">Open Scorecard above for the full match details.</p>}
  </div>;
}
function Empty() {
  return <div className="flex flex-col items-center px-5 pt-[126px] text-center"><img src={empty.url} alt="" width={816} height={816} loading="lazy" className="h-[132px] w-[160px] object-cover" /><p className="mt-5 text-[14px] leading-5 text-ink-body">You haven't joined any contest for this match. Join the action for upcoming matches and start winning!</p><Button asChild className="mt-4 h-[42px] bg-result-green px-6 text-[13px] font-black text-night-text"><Link to="/home">VIEW UPCOMING MATCHES</Link></Button></div>;
}