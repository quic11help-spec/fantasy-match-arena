import { expect, it } from "vitest";
import { contribution, type ContestEntry } from "./contest-model";
const entry = { id: "e", user: "U", code: "", team: "T1", captain: "a", viceCaptain: "b", players: [{ id: "a", name: "A" }, { id: "x", name: "Not Playing" }] } as ContestEntry;
const xi = Array.from({ length: 22 }, (_, i) => ({ name: i ? `P${i}` : "A", pts: 10 }));
it("gives 0 points and a not-in-lineup flag once both playing XIs are known", () => {
  expect(contribution(entry, entry.players[1]!, xi)).toMatchObject({ effective: 0, benched: true });
});
it("keeps a missing player unavailable while the lineup is still partial", () => {
  expect(contribution(entry, entry.players[1]!, xi.slice(0, 5))).toBeNull();
});
