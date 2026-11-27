import type { ContestResult } from "./contest-model";
/** Viewer ordering does not change competition rank or roster access. */
export function viewerFirstRows(rows: ContestResult[], owned: Set<string>) {
  return [...rows].sort((a, b) => Number(owned.has(b.entryId)) - Number(owned.has(a.entryId)) || (a.rank ?? Infinity) - (b.rank ?? Infinity));
}

export type BoardRow<L> = { kind: "team"; row: ContestResult } | { kind: "locked"; row: L };
/** One continuous rank order: own teams pinned first, then openable teams and name-only rows interleaved by rank.
 * Teams ranked beyond the loaded name-only page wait until that page is loaded, so ranks never jump ahead. */
export function mergedBoardRows<L extends { rank: number }>(teams: ContestResult[], locked: L[], owned: Set<string>, hasMore: boolean, preserveRanks = false): BoardRow<L>[] {
  const mine = viewerFirstRows(teams.filter(r => owned.has(r.entryId)), owned).map(row => ({ kind: "team", row }) as BoardRow<L>);
  const lastLocked = locked.length ? locked[locked.length - 1]!.rank : 0;
  const others = teams.filter(r => !owned.has(r.entryId) && (!hasMore || (r.rank ?? Infinity) <= lastLocked));
  const rest: BoardRow<L>[] = [...others.map(row => ({ kind: "team", row }) as BoardRow<L>), ...locked.map(row => ({ kind: "locked", row }) as BoardRow<L>)];
  const rankOf = (x: BoardRow<L>) => x.row.rank ?? Infinity;
  rest.sort((a, b) => rankOf(a) - rankOf(b) || Number(a.kind === "locked") - Number(b.kind === "locked"));
  if (preserveRanks) return [...mine, ...rest];
  // Display numbering counts every row (1,2,3,4...) like a running total; tied payouts stay unchanged.
  let prev = 0;
  const counted = rest.map(item => {
    const rank = item.row.rank;
    if (rank === null || !Number.isFinite(rank)) return item;
    prev = Math.max(rank, prev + 1);
    return item.kind === "team" ? { kind: "team", row: { ...item.row, rank: prev } } as BoardRow<L> : { kind: "locked", row: { ...item.row, rank: prev } } as BoardRow<L>;
  });
  return [...mine, ...counted];
}
