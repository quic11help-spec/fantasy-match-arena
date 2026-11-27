import type { ContestEntry } from "./contest-model";

export function renameContestEntries(
  entries: ContestEntry[],
  edits: { entryId: string; username: string }[],
) {
  if (
    !edits.length ||
    edits.length > 400 ||
    new Set(edits.map((e) => e.entryId)).size !== edits.length
  )
    throw new Error("Select distinct teams to rename");
  const names = new Map(
    edits.map((edit) => {
      const name = edit.username.trim();
      if (!name || name.length > 24 || Array.from(name).some((char) => char.charCodeAt(0) <= 0x1f))
        throw new Error("Username must be 1–24 characters");
      if (!entries.some((entry) => entry.id === edit.entryId)) throw new Error("Team not found");
      return [edit.entryId, name] as const;
    }),
  );
  return entries.map((entry) =>
    names.has(entry.id) ? { ...entry, user: names.get(entry.id) ?? entry.user } : entry,
  );
}
