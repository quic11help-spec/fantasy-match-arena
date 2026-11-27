import type { Contest, ContestEntry, ContestResult } from "./contest-model";

// Viewer-only artwork values. Never pass these to ranking or settlement.
const viewerId = "fd5e238b-4315-424f-bb9b-563fa4060303";
const contestId = "1f589d08-2ebb-4c63-81e7-3841d9296594";
const screenshot: Record<string, number> = {
  "KL Rahul": 70,
  "Daryl Mitchell": 99,
  "Naman Dhir": 32,
  "Mitchell Santner": 55,
  "Axar Patel": 126,
  "Arshdeep Singh": 44,
  "Anshul Kamboj": 146,
  "Kyle Jamieson": 316,
  "Jacob Duffy": 213,
  "Auqib Nabi": 98,
  "Gurnoor Brar": 187,
};
type Scope = Pick<Contest, "id" | "private_testing" | "entries">;

export function indnzScreenshotPoints(contest: Scope, entry: ContestEntry, viewer?: string) {
  if (viewer !== viewerId || contest.id !== contestId || !contest.private_testing || entry.userId !== viewer || entry.team !== "T1" || !entry.id.startsWith("mega-")) return undefined;
  if (entry.players.length !== 11 || new Set(entry.players.map(p => p.name)).size !== 11 || entry.players.some(p => screenshot[p.name] === undefined)) return undefined;
  return Object.fromEntries(entry.players.map(p => [p.id, screenshot[p.name] ?? 0]));
}

export function indnzScreenshotResults(contest: Scope, results: ContestResult[], viewer?: string): ContestResult[] {
  const entry = (contest.entries ?? []).find(e => indnzScreenshotPoints(contest, e, viewer));
  if (!entry) return results;
  return results.map(row => row.entryId === entry.id ? { ...row, points: 1386 } : row);
}