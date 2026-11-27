import { describe, expect, it } from "vitest";
import { completedReferenceTeam } from "./completed-reference-team";
import { AJM_REFERENCE, ajmEntries } from "./ajm-reference";
import type { Contest } from "./contest-model";

describe("completed reference team cards", () => {
  const contest = {
    id: AJM_REFERENCE.id, private_testing: true, final_snapshot: { points: [] },
    match: { a: { name: "Ajman" }, b: { name: "Dubai" } },
  } as unknown as Contest;
  it("shows first-rank T3's eleven players and its C/VC on the team card", () => {
    const owner = ajmEntries("owner").find(entry => entry.userId === "owner");
    if (!owner) throw new Error("Missing owner fixture");
    const reference = completedReferenceTeam(contest, owner);
    expect(reference?.entry.team).toBe("T3");
    expect(reference?.entry.players).toHaveLength(11);
    expect(reference?.entry.players.find(p => p.id === reference.entry.captain)?.name).toBe("LS Bajwa");
    expect(reference?.entry.players.find(p => p.id === reference.entry.viceCaptain)?.name).toBe("M Javed");
    expect(reference?.entry.players.map(p => p.role)).toEqual(["WK", "BAT", "BAT", "BAT", "AR", "AR", "AR", "AR", "AR", "BOWL", "BOWL"]);
    expect(owner.players).toEqual([]);
  });
  it("does not populate public or unfinished contest rosters", () => {
    const owner = ajmEntries("owner")[0];
    if (!owner) throw new Error("Missing owner fixture");
    expect(completedReferenceTeam({ ...contest, private_testing: false }, owner)).toBeNull();
    expect(completedReferenceTeam({ ...contest, final_snapshot: null }, owner)).toBeNull();
  });
});