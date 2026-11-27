import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { cachedContest } from "@/lib/contest-queries";
import { userIdQuery } from "@/lib/auth-queries";
import { Download, X } from "lucide-react";
import { TopHeader } from "@/components/come/TopHeader";
import { MatchResultHeader } from "@/components/come/MatchResultHeader";
import { EntryRows } from "@/components/come/ContestViews";
import { WinningsTab, StatsTab, CommentaryTab } from "@/components/come/ContestTabs";
import { Button } from "@/components/ui/button";
import { contestQuery } from "@/lib/contest-queries";
import { contestResults, displayPayouts, rupees, autoDreamTeam, joinedContestSize } from "@/lib/contest-model";
import { myWinsQuery } from "@/lib/my-wins";
import { megaKey } from "@/lib/mega";
import { contestReturnMatch } from "@/lib/contest-navigation";
import { getMatchPoints } from "@/lib/cricket.functions";
import { winningBoardLimit } from '@/lib/winning-reference-field';
export const Route = createFileRoute("/_authenticated/contest")({
  staticData: { sitemap: false },
  head: () => ({ meta: [
    { title: "Contest Leaderboard – Come Sports" },
    { name: "description", content: "Contest ranks, points and teams for every saved entry." },
    { property: "og:title", content: "Contest Leaderboard – Come Sports" },
    { property: "og:description", content: "Contest ranks, points and teams." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  validateSearch: (s: Record<string, unknown>) => ({ c: typeof s["c"] === "string" ? s["c"] : "" }),
  loaderDeps: ({ search }) => ({ c: search.c }),
  loader: async ({ context, deps }) => {
    const cached = cachedContest(context.queryClient, deps.c);
    if (cached && !context.queryClient.getQueryData(contestQuery(deps.c).queryKey)) context.queryClient.setQueryData(contestQuery(deps.c).queryKey, cached);
    if (deps.c) await context.queryClient.ensureQueryData(contestQuery(deps.c));
  },
  errorComponent: () => <p className="p-8 text-center text-night-sub">Could not load contest. Please try again.</p>,
  notFoundComponent: () => <p className="p-8 text-center text-night-sub">Contest unavailable.</p>,
  component: ContestPage,
});
function ContestPage() {
  const navigate = useNavigate();
  const { c } = Route.useSearch();
  const [tab, setTab] = useState("Leaderboard");
  const [promo, setPromo] = useState(true);
  const { data: contest, isPending } = useQuery({ ...contestQuery(c), enabled: !!c });
  const { data: user } = useQuery(userIdQuery);
  const { data: wins = [] } = useQuery(myWinsQuery);
  const provider = contest?.provider_id ?? "";
  const { data: live = [] } = useQuery({ queryKey: ["match-points", provider], enabled: !!provider && !contest?.final_snapshot, refetchInterval: 20_000, queryFn: () => getMatchPoints({ data: { id: provider } }) });
  if (isPending) return <div className="min-h-screen bg-paper"><TopHeader /><p className="p-8 text-center text-ink-grey">Loading…</p></div>;
  if (!contest) return <div className="min-h-screen bg-paper"><TopHeader /><p className="p-8 text-center text-ink-grey">Contest not found.</p></div>;
  const scores = contest.final_snapshot?.points ?? live;
  const dreamIds = contest.final_snapshot ? (contest.final_snapshot.dreamPlayerIds.length ? contest.final_snapshot.dreamPlayerIds : autoDreamTeam(contest.entries, contest.final_snapshot.points)) : [];
  const myWin = rupees(wins.find((w) => megaKey(w) === contest.match_key)?.won);
  const shown = displayPayouts(contest, contestResults(contest, contest.final_snapshot?.points ?? live), { userId: user, amount: myWin });
  const results = shown;
  const myResults = user ? results.filter((r) => contest.entries.find((e) => e.id === r.entryId)?.userId === user) : [];
  const otherResults = results.filter((r) => !myResults.some((mine) => mine.entryId === r.entryId)).slice(0, winningBoardLimit(contest.entries, contest.private_testing, results.length));
  return <div className="match-reference min-h-screen bg-paper pb-10 font-roboto"><TopHeader reference /><MatchResultHeader match={contest.match} prize={contest.prize} entry={contest.entry_fee} onBack={() => navigate({ to: "/completed", search: { m: JSON.stringify(contestReturnMatch(contest)), tab: "contests" }, replace: true })} />
    {promo && <div className="flex items-center bg-result-promo py-0.5 pl-5 pr-[2px] text-[12px] text-result-promo-text">Earn <span className="coin-c mx-1">C</span>1 for every ₹10 spent on a contest entry<Button variant="ghost" size="icon" aria-label="Close" onClick={() => setPromo(false)} className="ml-auto"><X className="!h-[26px] !w-[26px]" strokeWidth={1.8} /></Button></div>}
    <nav className="reference-tabs no-scrollbar !gap-7">{["Winnings", "Leaderboard", "Commentary", "Stats"].map((t) => <Button variant="ghost" aria-selected={tab === t} key={t} onClick={() => setTab(t)} className={`border-b-[3px] py-3 text-[16px] font-bold ${tab === t ? "border-brand-red text-brand-red" : "border-transparent text-ink-grey"}`}>{t}</Button>)}</nav>
    {tab === "Leaderboard" && <>
      <div className="flex gap-[22px] border-b border-paper-line px-4 py-[9px] text-[10px] leading-[14px] text-ink">{["Compare", "Teams List", "Ranking List"].map((l) => <span key={l} className="flex flex-col items-center gap-[3px]">{l === "Compare" ? <span className="vs-glyph" aria-hidden><span>V</span><span>S</span></span> : <Download className="h-4 w-4" />}{l}</span>)}</div>
      <p className="pt-1 text-center text-[13px] leading-[18px] text-pay">{contest.final_snapshot ? `Points last updated${contest.match.score?.a?.match(/\(([\d.]+)\)/)?.[1] ? ` at ${contest.match.score.a.match(/\(([\d.]+)\)/)?.[1]} overs` : " — Final"}` : "Points update with the live score"}</p>
      <div className="flex border-b border-paper-line px-4 py-2 text-[13px] text-ink-grey"><span className="flex-1">All Teams ({joinedContestSize(contest)})</span><span className="w-16 text-right">Points</span><span className="w-[67px] text-right">Rank</span></div>
      <EntryRows key={contest.id} contest={contest} results={[...myResults, ...otherResults]} scores={scores} userId={user} />
    </>}
    {tab === "Winnings" && <WinningsTab contest={contest} />}
    {tab === "Stats" && <StatsTab contest={contest} scores={scores} dreamIds={dreamIds} mine={contest.entries.find((e) => !!user && e.userId === user)} />}
    {tab === "Commentary" && <CommentaryTab contest={contest} scores={scores} />}
  </div>;
}
