import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { TopHeader } from "@/components/come/TopHeader";
import { TeamPitch } from "@/components/come/TeamPitch";
import { contestQuery } from "@/lib/contest-queries";
import { getMatchPoints } from "@/lib/cricket.functions";
import { LIVE_POINTS_REFRESH_MS, LIVE_POINTS_CACHE_MS } from "@/lib/live-refresh";
import { autoDreamTeam, isWomenMatch, shownResults } from "@/lib/contest-model";
import { canOpenTeam, participantBoardTeams } from "@/lib/team-access";
import { boardOpenLimit } from "@/lib/board-fill";
import { indnzFirstEntry, viewerEntryIds } from "@/lib/indnz-live-reference";
import { completedReferenceTeam } from "@/lib/completed-reference-team";
import { indnzScreenshotPoints } from "@/lib/indnz-screenshot-points";
import { userIdQuery } from "@/lib/auth-queries";
import { Button } from "@/components/ui/button";
import { contestReturnMatch } from "@/lib/contest-navigation";
import { LockKeyhole } from "lucide-react";
import pitchAsset from "@/assets/pitch-grass.webp.asset.json";
import maleAsset from "@/assets/player-male.png.asset.json";
import femaleAsset from "@/assets/player-silhouette.png.asset.json";
import trophyAsset from "@/assets/pitch-trophy.png.asset.json";
import { isSswpsw21, SSWPSW21_SCORES } from '@/lib/sswpsw21-live-reference';
export const Route = createFileRoute("/_authenticated/team")({
  staticData: { sitemap: false },
  head: () => ({ links: [pitchAsset, maleAsset, femaleAsset, trophyAsset].map((asset) => ({ rel: "preload", as: "image", href: asset.url })), meta: [
    { title: "Team Preview – Come Sports" },
    { name: "description", content: "Players, captain, vice-captain and points for a fantasy team." },
    { property: "og:title", content: "Team Preview – Come Sports" },
    { property: "og:description", content: "Fantasy team players and points." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  validateSearch: (s: Record<string, unknown>) => ({ c: typeof s["c"] === "string" ? s["c"] : "", e: typeof s["e"] === "string" ? s["e"] : "" }),
  loaderDeps: ({ search }) => ({ c: search.c }),
  loader: async ({ context, deps }) => {
    if (deps.c) await context.queryClient.ensureQueryData(contestQuery(deps.c));
  },
  errorComponent: () => <p className="p-8 text-center text-night-sub">Could not load team. Please try again.</p>,
  notFoundComponent: () => <p className="p-8 text-center text-night-sub">Team unavailable.</p>,
  component: TeamPage,
});
function TeamPage() {
  const { c, e } = Route.useSearch();
  const navigate = useNavigate();
  const { data: viewer } = useQuery(userIdQuery);
  const { data: contest, isPending } = useQuery({ ...contestQuery(c), enabled: !!c });
  const provider = contest?.provider_id || contest?.match?.providerId || "";
  const { data: apiLive = [] } = useQuery({ queryKey: ["match-points", provider], enabled: !!provider && !contest?.final_snapshot, staleTime: LIVE_POINTS_CACHE_MS, refetchInterval: LIVE_POINTS_REFRESH_MS, queryFn: () => getMatchPoints({ data: { id: provider } }) });
  const live = isSswpsw21(contest ?? undefined) ? SSWPSW21_SCORES : apiLive;
  const storedEntry = contest?.entries.find((x) => x.id === e);
  const entry = contest && storedEntry ? indnzFirstEntry(contest, shownResults(contest, contest.final_snapshot?.points ?? live), storedEntry, viewer) : storedEntry;
  if (isPending) return <div className="min-h-screen bg-night"><TopHeader /><p className="p-8 text-center text-night-sub">Loading team…</p></div>;
  if (!contest || !entry) return <div className="min-h-screen bg-night"><TopHeader /><p className="p-8 text-center text-night-sub">Team unavailable.</p></div>;
  const results = shownResults(contest, contest.final_snapshot?.points ?? live);
  const rank = results.find((result) => result.entryId === entry.id)?.rank;
  const close = () => contest.final_snapshot ? navigate({ to: "/contest", search: { c }, replace: true }) : navigate({ to: "/live", search: { m: JSON.stringify({ ...contestReturnMatch(contest), time: "Live" }), c }, replace: true });
  const allowed = boardOpenLimit(contest) ? participantBoardTeams(results, viewerEntryIds(contest, viewer)).some(r => r.entryId === entry.id && r.points !== null) : canOpenTeam(rank, entry.userId, viewer);
  if (!allowed) return <div className="match-reference min-h-screen bg-night"><TopHeader reference /><div className="flex flex-col items-center gap-4 p-8 text-night-text"><LockKeyhole className="h-8 w-8" /><p>Team locked</p><Button variant="outline" onClick={close}>Back to leaderboard</Button></div></div>;
  const done = !!contest.final_snapshot;
  const upcoming = !done && !contest.match.footer && contest.match.time !== "Live" && !(contest.match.start && contest.match.start <= Date.now()) && !live.length;
  const reference = completedReferenceTeam(contest, entry);
  const displayPoints = indnzScreenshotPoints(contest, entry, viewer);
  return <div className="match-reference min-h-screen bg-night"><TopHeader reference /><TeamPitch entry={reference?.entry ?? entry} displayPoints={displayPoints} scores={reference?.scores ?? contest.final_snapshot?.points ?? live} completed={done} upcoming={upcoming} matchSides={reference && "groundFirst" in reference ? [contest.match.b, contest.match.a] : [contest.match.a, contest.match.b]} women={isWomenMatch(contest.match)} own={!!viewer && entry.userId === viewer} sideCodes={{ [contest.match.a.name]: reference?.codes[0] ?? contest.match.a.code, [contest.match.b.name]: reference?.codes[1] ?? contest.match.b.code }} dreamIds={reference?.dreamIds ?? (contest.final_snapshot ? (contest.final_snapshot.dreamPlayerIds.length ? contest.final_snapshot.dreamPlayerIds : autoDreamTeam(contest.entries, contest.final_snapshot.points)) : [])} onClose={close} /></div>;
}