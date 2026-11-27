export type CompletionCandidate = { entries: unknown; match: unknown };

export function eligibleForCompletion(row: CompletionCandidate, now: number): boolean {
  if (!Array.isArray(row.entries) || row.entries.length === 0) return false;
  const match = row.match as { start?: number } | null;
  return !match?.start || match.start + 60 * 60_000 < now;
}

/** A keyset cursor continues past ineligible pages instead of rereading the same newest rows. */
export async function completionCandidates<
  T extends CompletionCandidate & { id: string; created_at: string },
>(
  readPage: (cursor: { createdAt: string; id: string } | null, size: number) => Promise<T[]>,
  now: number,
  maxCandidates = 40,
) {
  const candidates: T[] = [];
  let cursor: { createdAt: string; id: string } | null = null;
  // Read small metadata pages only. Provider work remains capped at forty contests.
  for (;;) {
    const page = await readPage(cursor, 200);
    for (const row of page) {
      if (eligibleForCompletion(row, now)) candidates.push(row);
      if (candidates.length === maxCandidates) return candidates;
    }
    const last = page.at(-1);
    if (page.length < 200 || !last) return candidates;
    cursor = { createdAt: last.created_at, id: last.id };
  }
}
