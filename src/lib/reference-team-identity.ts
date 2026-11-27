import type { Contest, ContestEntry } from './contest-model';
import { renameContestEntries } from './contest-names';

/** Reference-only identity merge: never changes real paid teams or results. */
export function sameReferenceOwner(entries: ContestEntry[], selected: ContestEntry) {
  if (!selected.userId) return entries;
  return entries.map(entry => entry.userId === selected.userId
    ? { ...entry, user: selected.user, code: selected.code } : entry);
}

export function referenceTeamIdentity(contest: Contest): Contest {
  const refs = contest.final_snapshot?.referenceResults;
  if (!contest.private_testing || contest.provider_id || !refs?.length) return contest;
  const ranked = refs.filter(row => row.rank !== null)
    .sort((a, b) => (a.rank ?? Infinity) - (b.rank ?? Infinity))
    .map(row => contest.entries.find(entry => entry.id === row.entryId && entry.userId))
    .filter((entry): entry is ContestEntry => entry !== undefined);
  const selected = new Map<string, ContestEntry>();
  for (const entry of ranked) {
    if (entry.userId && !selected.has(entry.userId)) selected.set(entry.userId, entry);
  }
  if (!selected.size) return contest;
  return { ...contest, entries: contest.entries.map(entry => {
    const source = entry.userId ? selected.get(entry.userId) : undefined;
    return source ? { ...entry, user: source.user, code: source.code } : entry;
  }) };
}

/** Explicit name edits only; no automatic writes to historical contests. */
export function renameReferenceTeams(contest: Contest, edits: { entryId: string; username: string }[]) {
  const entries = renameContestEntries(contest.entries, edits);
  if (!contest.private_testing || contest.provider_id || !contest.final_snapshot?.referenceResults?.length) return entries;
  const names = new Map<string, string>();
  for (const edit of edits) {
    const entry = entries.find(row => row.id === edit.entryId);
    if (!entry?.userId) continue;
    const prior = names.get(entry.userId);
    if (prior && prior !== entry.user) throw new Error('Same account teams need one username');
    names.set(entry.userId, entry.user);
  }
  return entries.map(entry => {
    const user = entry.userId ? names.get(entry.userId) : undefined;
    return user ? { ...entry, user } : entry;
  });
}