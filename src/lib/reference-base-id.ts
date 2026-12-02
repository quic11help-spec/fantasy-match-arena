/** Copies of a screenshot fixture for other numbers point back to their base contest so tiers, size, labels and rosters stay shared. */
export function referenceBaseId(contest: { id: string; final_snapshot?: unknown }) {
  const base = (contest.final_snapshot as { referenceBaseId?: unknown } | null | undefined)?.referenceBaseId;
  return typeof base === 'string' ? base : contest.id;
}
