import type { Match } from "@/components/come/MatchCard";
import { byRecent } from "@/lib/come-data";
import type { MyContestMatch } from "@/lib/my-contests";

/** Saved matches must not wait for unrelated live scores or wallet/profile requests. */
export function savedMatchesPending(identityPending: boolean, savedSourcesPending: boolean[], savedCards: Match[]): boolean {
  return identityPending || (savedCards.length === 0 && savedSourcesPending.some(Boolean));
}

/** Compare stable start dates, never a stored relative label such as Today. */
const fixtureDay = (m: Match) => m.start && Number.isFinite(m.start)
  ? new Date(m.start).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }) : m.day;
const same = (a: Match, b: Match) => [a.a.code, a.b.code].sort().join() === [b.a.code, b.b.code].sort().join() && fixtureDay(a) === fixtureDay(b);

/** Display-only reconciliation: a completed card supersedes its stale active duplicate. */
export function withoutCompletedDuplicates<T extends Match>(active: T[], completed: Match[]): T[] {
  return active.filter(card => !completed.some(done => same(card, done)));
}

/**
 * Home "My Matches" strip: live/upcoming cards first, then every completed card the account has —
 * admin-credited wins, saved contests and the account's screenshot history (display-only).
 */
export function homeMatchCards(active: MyContestMatch[], credited: Match[], mine: MyContestMatch[], history: Match[]): Match[] {
  const completed = [...credited, ...mine.filter((c) => c.stage === "Completed" && !credited.some((w) => same(w, c)))];
  const older = history.filter((h) => !completed.some((c) => same(c, h)));
  return [...withoutCompletedDuplicates(active, completed), ...[...completed, ...older].sort(byRecent)];
}
