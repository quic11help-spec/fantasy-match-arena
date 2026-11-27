import { describe, expect, it } from "vitest";
import { joinPractice, practicePlayers } from "./practice-contest";
const players = practicePlayers().slice(0, 11);
const entry = { id: "practice-t1", user: "Tester", code: "TEST", team: "T1", players, captain: players[0]?.id ?? "", viceCaptain: players[1]?.id ?? "" };
describe("isolated practice joining", () => {
  it("requires eleven players before joining", () => {
    expect(() => joinPractice({ ...entry, players: players.slice(0, 10) }, [])).toThrow();
    expect(joinPractice(entry, [])).toHaveLength(1);
  });
  it("requires different captain and vice captain", () => {
    expect(() => joinPractice({ ...entry, viceCaptain: entry.captain }, [])).toThrow();
  });
  it("rejects real-match players from the sample contest", () => {
    expect(() => joinPractice({ ...entry, players: players.map(p => ({ ...p, id: `real-${p.id}` })) }, [])).toThrow();
  });
  it("does not duplicate a repeat join", () => {
    expect(joinPractice(entry, [entry])).toEqual([entry]);
  });
});