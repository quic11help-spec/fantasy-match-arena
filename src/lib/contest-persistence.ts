/** Conditional persistence must acknowledge a saved row, not merely a successful request. */
export async function preserveFinalResult(
  write: () => PromiseLike<{ data: { id: string } | null; error: unknown }>,
) {
  const result = await write();
  if (result.error || !result.data)
    throw new Error("Contest changed. Refresh and retry completion.");
  return result.data.id;
}

/** One database transaction owns the whole batch; a conflict cannot leave earlier saves committed. */
export async function saveDistributionBatch<T>(
  updates: T[],
  save: (updates: T[]) => PromiseLike<{ error: unknown }>,
) {
  const result = await save(updates);
  if (result.error) throw new Error("Contest changed; calculate again");
}
