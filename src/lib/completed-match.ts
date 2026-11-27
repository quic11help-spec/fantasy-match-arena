import type { Match } from "@/components/come/MatchCard";

export type FinalMatchInfo = {
  status?: string;
  score?: { inning?: string; r: number; w: number; o: number }[];
};

/** Store final innings with the saved fixture's side order, not the feed's order. */
export function completedMatch(match: Match, info: FinalMatchInfo): Match {
  const scoreFor = (name: string) => info.score?.filter((s) =>
    String(s.inning ?? "").replace(/\s+inning\s+\d+$/i, "").trim().toLowerCase() === name.toLowerCase()
  ).map((s) => `${s.r}/${s.w} (${Number(s.o).toFixed(1)})`).join(" & ") || undefined;
  return {
    ...match,
    time: "Completed",
    lineup: false,
    status: info.status || match.status,
    ...((info.status || match.footer) ? { footer: info.status || match.footer || "" } : {}),
    score: { a: scoreFor(match.a.name) || match.score?.a, b: scoreFor(match.b.name) || match.score?.b },
  };
}