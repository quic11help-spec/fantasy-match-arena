import { describe, expect, it } from "vitest";
import { renameContestEntries } from "./contest-names";
import type { ContestEntry } from "./contest-model";
const entries: ContestEntry[] = [{ id: "first", user: "Old", code: "ABC", team: "T1", userId: "owner", players: [{ id: "p1", name: "Player" }], captain: "p1", viceCaptain: "p2" }, { id: "second", user: "Other", code: "DEF", team: "T2", players: [], captain: "", viceCaptain: "" }];
describe("preview username edits", () => {
  it("changes only the chosen display name, retaining roster and account identity", () => {
    const result = renameContestEntries(entries, [{ entryId: "first", username: " Rahul " }]);
    expect(result[0]).toEqual({ ...entries[0], user: "Rahul" });
    expect(result[1]).toEqual(entries[1]);
    expect(entries[0]?.user).toBe("Old");
  });
  it("rejects unknown teams", () => expect(() => renameContestEntries(entries, [{ entryId: "missing", username: "Rahul" }])).toThrow("Team not found"));
  it("rejects empty usernames", () => expect(() => renameContestEntries(entries, [{ entryId: "first", username: " " }])).toThrow("1–24"));
  it("rejects names longer than 24 characters", () => expect(() => renameContestEntries(entries, [{ entryId: "first", username: "x".repeat(25) }])).toThrow("1–24"));
});