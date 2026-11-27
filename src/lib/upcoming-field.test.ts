import { expect, it } from "vitest";
import { upcomingField } from "./upcoming-field";
import { resultsFor, type ContestEntry } from "./contest-model";
it("represents exactly 500000 testing entries with one real joined team and no invented points", () => {
  const players = Array.from({ length: 11 }, (_, i) => ({ id: `p${i}`, name: `Player ${i}` }));
  const team: ContestEntry = { id: "saved", userId: "36176535", user: "JK", code: "JK", team: "T1", players, captain: "p0", viceCaptain: "p1" };
  const field = upcomingField([team], 500000);
  expect(Object.values(field.weights).reduce((a, b) => a + b, 0)).toBe(500000);
  expect(field.entries.filter(e => e.userId === "36176535")).toHaveLength(1);
  expect(field.weights["saved"]).toBe(1);
  expect(field.entries.length).toBeLessThanOrEqual(111);
  expect(resultsFor(field.entries, []).every(r => r.points === null && r.rank === null)).toBe(true);
});