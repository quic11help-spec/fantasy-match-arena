/** Only the first twenty ranked teams have an inspectable roster. */
export function canOpenRankedTeam(rank: number | null | undefined): boolean {
  return typeof rank === 'number' && Number.isInteger(rank) && rank >= 1 && rank <= 20;
}

export function canOpenTeam(rank: number | null | undefined, entryUserId?: string, viewerId?: string) {
  return canOpenRankedTeam(rank) || (rank == null && !!viewerId && entryUserId === viewerId);
}

/** A bounded name-only board exposes exactly twenty representative teams, even when scores tie. */
export function boardTopTeams<T extends { entryId: string; rank: number | null; points: number | null }>(results: T[]) {
  return [...results].sort((a, b) => (a.rank ?? Infinity) - (b.rank ?? Infinity) || (b.points ?? -Infinity) - (a.points ?? -Infinity)).slice(0, 20);
}

/** Keep the twenty-roster limit while including a participant's own representative teams. */
export function participantBoardTeams<T extends { entryId: string; rank: number | null; points: number | null }>(results: T[], owned: Set<string>) {
  const mine = results.filter(row => owned.has(row.entryId));
  const others = boardTopTeams(results).filter(row => !owned.has(row.entryId));
  return [...mine, ...others].slice(0, 20);
}