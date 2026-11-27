import type { ContestEntry } from "./contest-model";
import { validateEntry } from "./contest-model";
import type { SelectionPlayer } from "./reference-squad";

/** Deliberately fictional fixture; never mixed into provider squads or paid entry storage. */
export function practicePlayers(): SelectionPlayer[] {
  return ["Practice A", "Practice B"].flatMap((side, team) =>
    Array.from({ length: 11 }, (_, i) => ({
      id: `practice-${team}-${i}`,
      name: `${team ? "B" : "A"} Sample ${i + 1}`,
      side,
      role: i === 0 ? "WK" as const : i < 4 ? "BAT" as const : i < 7 ? "AR" as const : "BOWL" as const,
      credits: 8,
    })),
  );
}
export function joinPractice(entry: ContestEntry, entries: ContestEntry[]): ContestEntry[] {
  validateEntry(entry);
  if (entry.players.length !== 11 || new Set(entry.players.map(p => p.id)).size !== 11) throw new Error("Select 11 players");
  const pool = practicePlayers();
  if (entry.players.some(p => !pool.some(s => s.id === p.id && s.name === p.name && s.side === p.side && s.role === p.role)))
    throw new Error("Use practice players only");
  return entries.some(e => e.id === entry.id) ? entries : [...entries, entry];
}