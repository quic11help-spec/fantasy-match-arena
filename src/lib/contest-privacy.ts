/** RLS verifies reads; this additional filter must retain explicitly placed participants. */
export function canReadPrivateContest(row: { private_testing: boolean; private_owner_id?: string | null; entries?: unknown }, userId: string) {
  return !row.private_testing || !row.private_owner_id || row.private_owner_id === userId ||
    (Array.isArray(row.entries) && row.entries.some((entry: unknown) => !!entry && typeof entry === "object" && "userId" in entry && entry.userId === userId));
}
