import { BHW_REFERENCE } from "./bhw-reference";
import { MRW_REFERENCE } from "./mrw-reference";
import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Match } from "@/components/come/MatchCard";
import { referenceDisplayResults, viewerDisplayPayouts, type Contest } from "@/lib/contest-model";
import { formatINR } from "@/lib/inr";
import { sameFixture } from "@/lib/mega";
import { ownerContestVisible } from "./owner-rank-reference";
import { ownsBoardPreview } from "./board-fill";
import { indnzLiveReference } from "./indnz-live-reference";

export type MyContestMatch = Match & { stage: "Upcoming" | "Live" | "Completed"; rankAppliedAt?: number; oldWinSet?: boolean };

export function currentContestCards(cards: MyContestMatch[], liveMatches: Match[]): MyContestMatch[] {
  return cards.map((card) => {
    if (card.stage === "Completed") return card;
    const current = liveMatches.find((m) => sameFixture(m, card)) ?? (card.providerId ? liveMatches.find((m) => (m.providerId || m.id) === card.providerId) : undefined);
    // Started, no longer in the live feed and not yet frozen: results are being finalized.
    if (!current && card.stage === "Live" && !(card as { privateScreenshotTest?: boolean }).privateScreenshotTest && liveMatches.length && (card.start ?? Infinity) < Date.now() - 60 * 60_000)
      return { ...card, time: "In Review" };
    if (!current || current.time !== "Live") return card;
    return { ...card, score: current.score ?? card.score, status: current.status, time: "Live", providerId: current.providerId || current.id, stage: "Live" };
  });
}

/** Matches where the signed-in user has saved teams in a readable contest, shaped like My Matches cards. */
export function myContestCards(contests: (Pick<Contest, "id" | "match" | "provider_id" | "entries" | "final_snapshot" | "finalized_at"> & { match_key?: string; prize?: string; private_testing?: boolean; payout_config?: Contest["payout_config"] })[], userId: string, now = Date.now()): MyContestMatch[] {
  const byMatch = new Map<string, { m: Match; teams: Set<string>; contests: number; won: number; final: boolean; ended: number; applied: number; oldWinSet: boolean }>();
  for (const c of contests) {
    if (!ownerContestVisible(c, userId)) continue;
    const mine = c.entries.filter((e) => e.userId === userId);
    const boardPreview = ownsBoardPreview({ private_testing: c.private_testing ?? false, payout_config: c.payout_config ?? null }, userId);
    if (!mine.length && !boardPreview) continue;
    const key = [c.match.a.code, c.match.b.code].sort().join() + c.match.day;
    const displayContest = { ...c, private_testing: c.private_testing ?? false } as Contest;
    const shown = viewerDisplayPayouts(displayContest, referenceDisplayResults(displayContest, c.final_snapshot?.results ?? []), userId);
    // Owner chose: only the latest IND-NZ shows a big win; BH-W and AS-W reference cards show ₹49 (display-only).
    const won = c.id === BHW_REFERENCE.id || c.id === MRW_REFERENCE.id ? 49 : mine.reduce((s, e) => s + (shown.find((r) => r.entryId === e.id)?.payout ?? 0), 0);
    const providerId = c.match.providerId || c.provider_id;
    const m: Match = { ...c.match, ...(c.match_key ? { matchKey: c.match_key } : {}), ...(providerId ? { providerId } : {}), prize: indnzLiveReference(displayContest, userId)?.prize || c.prize || c.match.prize };
    const cur = byMatch.get(key) ?? { m, teams: new Set<string>(), contests: 0, won: 0, final: true, ended: 0, applied: 0, oldWinSet: false };
    // Admin Rank Switch stamps when it set this match for the viewer; the newest stamp is the one real win.
    const snap = (c.final_snapshot ?? {}) as { rankAppliedAt?: Record<string, number>; oldWinPayouts?: Record<string, unknown> };
    cur.applied = Math.max(cur.applied, Number(snap.rankAppliedAt?.[userId]) || 0);
    if (Object.keys((snap.oldWinPayouts?.[userId] as object | undefined) ?? {}).length) cur.oldWinSet = true;
    const endedAt = c.finalized_at ? Date.parse(c.finalized_at) : NaN;
    if (Number.isFinite(endedAt)) cur.ended = Math.max(cur.ended, endedAt);
    if (boardPreview) cur.teams.add("T1");
    // Viewer-only display corrections also narrow the shown team count to the paid display teams.
    const overrides = c.finalized_at ? c.final_snapshot?.presentationPayouts?.[userId] : undefined;
    (overrides ? mine.filter((e) => (overrides[e.id] ?? 0) > 0) : mine).forEach((e) => cur.teams.add(e.team || e.id)); cur.contests += 1; cur.won += won; cur.final = cur.final && !!c.finalized_at;
    byMatch.set(key, cur);
  }
  return [...byMatch.entries()].map(([key, v]) => ({
    ...v.m,
    id: `my-${key}`,
    ...(v.final && v.ended ? { finishedAt: v.ended } : {}),
    ...(v.applied ? { rankAppliedAt: v.applied } : {}),
    ...(v.oldWinSet ? { oldWinSet: true } : {}),
    time: !v.final && (v.m.time === "Live" || (v.m.start ?? Infinity) <= now) ? "Live" : v.m.time,
    footer: `${v.teams.size} Team${v.teams.size === 1 ? "" : "s"} · ${v.contests} Contest${v.contests === 1 ? "" : "s"}`,
    won: v.final && v.won > 0 ? formatINR(Math.round(v.won * 100) / 100) : undefined,
    stage: v.final ? "Completed" : v.m.time === "Live" || (v.m.start ?? Infinity) <= now ? "Live" : "Upcoming",
  }));
}

let lastAutoFinalize = 0;
export const myContestsQuery = queryOptions({
  queryKey: ["my-contest-matches"],
  staleTime: 30_000,
  refetchInterval: 30_000,
  queryFn: async (): Promise<MyContestMatch[]> => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return [];
    const { data, error } = await supabase.from("match_contests").select("id, match_key, match, prize, provider_id, entries, final_snapshot, finalized_at, private_testing, payout_config").order("created_at", { ascending: false }).limit(100);
    if (error) throw error;
    const cards = myContestCards((data ?? []) as unknown as Contest[], session.user.id);
    if (cards.some((c) => c.stage === "Live") && Date.now() - lastAutoFinalize > 3 * 60_000) {
      lastAutoFinalize = Date.now();
      // Completion checks must not hold back the live cards; the next refresh reads frozen results.
      void import("@/lib/contests.functions").then(({ autoFinalizeEnded }) => autoFinalizeEnded()).catch(() => {});
    }
    return cards;
  },
});
