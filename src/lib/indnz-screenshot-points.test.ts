import { expect, it } from "vitest";
import type { Contest, ContestEntry, ContestResult } from "./contest-model";
import { indnzScreenshotPoints, indnzScreenshotResults } from "./indnz-screenshot-points";

const names = ["KL Rahul", "Daryl Mitchell", "Naman Dhir", "Mitchell Santner", "Axar Patel", "Arshdeep Singh", "Anshul Kamboj", "Kyle Jamieson", "Jacob Duffy", "Auqib Nabi", "Gurnoor Brar"];
const viewer = "fd5e238b-4315-424f-bb9b-563fa4060303";
const entry: ContestEntry = { id: "mega-37", userId: viewer, user: "User486779JH", code: "9R2NO", team: "T1", players: names.map((name, i) => ({ id: String(i), name })), captain: "7", viceCaptain: "8" };
const contest = { id: "1f589d08-2ebb-4c63-81e7-3841d9296594", private_testing: true, entries: [entry] } as Contest;

it("shows screenshot's eleven effective points totaling 1,386 including C and VC", () => {
  const points = indnzScreenshotPoints(contest, entry, viewer);
  expect(Object.values(points ?? {})).toEqual([70, 99, 32, 55, 126, 44, 146, 316, 213, 98, 187]);
  expect(Object.values(points ?? {}).reduce((sum, n) => sum + n, 0)).toBe(1386);
});
it("changes only displayed total and preserves input points, rank and payout", () => {
  const rows: ContestResult[] = [{ entryId: entry.id, points: 1468, rank: 1, payout: 1888688 }, { entryId: "other", points: 1500, rank: 2, payout: 620000 }];
  expect(indnzScreenshotResults(contest, rows, viewer)).toEqual([{ ...rows[0], points: 1386 }, rows[1]]);
  expect(rows[0]).toEqual({ entryId: entry.id, points: 1468, rank: 1, payout: 1888688 });
});
it("never overrides another viewer, contest, public team or unknown roster", () => {
  expect(indnzScreenshotPoints(contest, entry, "other")).toBeUndefined();
  expect(indnzScreenshotPoints({ ...contest, id: "other" }, entry, viewer)).toBeUndefined();
  expect(indnzScreenshotPoints({ ...contest, private_testing: false }, entry, viewer)).toBeUndefined();
  expect(indnzScreenshotPoints(contest, { ...entry, team: "T2" }, viewer)).toBeUndefined();
  expect(indnzScreenshotPoints(contest, { ...entry, players: [] }, viewer)).toBeUndefined();
});