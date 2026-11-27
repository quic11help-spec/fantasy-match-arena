import { validateEntry, type ContestEntry } from "./contest-model";

/** Pre-lineup private field: saved squad rosters with C/VC variants, never invented points. */
export function upcomingField(saved: ContestEntry[], size: number) {
  if (!Number.isSafeInteger(size) || size < saved.length || size > 10_000_000 || !saved.length) throw new Error("Invalid testing field size");
  saved.forEach(validateEntry);
  const variants: ContestEntry[] = [];
  const template = saved[0];
  if (!template) throw new Error("Save a team first");
  for (const captain of template.players) for (const vice of template.players) {
    if (captain.id === vice.id || variants.length >= size - saved.length) continue;
    const n = variants.length + 1;
    variants.push({ id: `mega-pre-${n}`, players: template.players, user: `User${10000000 + n}`, code: `TEST${n}`, team: "T1", captain: captain.id, viceCaptain: vice.id });
  }
  const entries = [...saved, ...variants];
  const weights: Record<string, number> = Object.fromEntries(saved.map(e => [e.id, 1]));
  const remaining = size - saved.length;
  variants.forEach((e, i) => { weights[e.id] = Math.floor(remaining / variants.length) + (i < remaining % variants.length ? 1 : 0); });
  return { entries, weights };
}