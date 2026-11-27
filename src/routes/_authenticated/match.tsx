import { createFileRoute, useRouter } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import { TimeLeft } from "@/components/come/TimeLeft";
import { TopHeader } from "@/components/come/TopHeader";
import { MatchEntryJourney } from "@/components/come/MatchEntryJourney";
import { parseMatch } from "@/lib/contest-model";

export const Route = createFileRoute("/_authenticated/match")({
  staticData: { sitemap: false },
  validateSearch: (s: Record<string, unknown>) => ({ m: typeof s["m"] === "string" ? s["m"] : "" }),
  head: () => ({
    meta: [
      { title: "Match Contests – Come Sports" },
      { name: "description", content: "Contests, prize pools and entry details for this match on Come Sports." },
      { property: "og:title", content: "Match Contests – Come Sports" },
      { property: "og:description", content: "Contests and prize pools for this match." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MatchPage,
});

function MatchPage() {
 const {m:raw}=Route.useSearch();const router=useRouter();const match=parseMatch(raw);
 return <div className="match-reference upcoming-reference min-h-screen bg-paper pb-24 font-roboto text-ink">
  <TopHeader reference />
  <header className="rf-matchbar"><button type="button" aria-label="Back" onClick={()=>router.navigate({to:"/home"})}><ChevronLeft strokeWidth={1.6}/></button><div><h1><b>{match?.a.code}</b> v <b>{match?.b.code}</b></h1>{match&&<TimeLeft m={match}/>}</div></header>
  {match?<MatchEntryJourney match={match}/>:<p className="p-8 text-center text-ink-grey">Match unavailable.</p>}
 </div>;
}

