import { describe, expect, it } from "vitest";
import { addPlayerError, teamRuleError, type ContestPlayer } from "./contest-model";
const mk = (i: number, side: string, role: NonNullable<ContestPlayer["role"]>, credits = 9): ContestPlayer => ({ id: `p${i}`, name: `P${i}`, side, role, credits });
const roles: NonNullable<ContestPlayer["role"]>[] = ["WK", "BAT", "BAT", "BAT", "AR", "AR", "AR", "BOWL", "BOWL", "BOWL", "BOWL"];
const team = (sideOf: (i: number) => string, credits = 9) => roles.map((r, i) => mk(i, sideOf(i), r, credits));
describe("team rules", () => {
  it("allows a normal 11 within 100 credits", () => { expect(teamRuleError(team((i) => (i < 6 ? "A" : "B")))).toBeNull(); });
  it("max 10 players from one team", () => {
    expect(teamRuleError(team(() => "A"))).toBe("Max 10 players from 1 team");
    expect(addPlayerError(team(() => "A").slice(0, 10), mk(99, "A", "BOWL"))).toBe("Max 10 players from 1 team");
  });
  it("at least 1 of every role", () => {
    const t = team((i) => (i < 6 ? "A" : "B")); t[0] = mk(0, "A", "BAT");
    expect(teamRuleError(t)).toBe("Select at least 1 Wicket-Keeper");
  });
  it("max 8 of one role", () => {
    const sel = Array.from({ length: 8 }, (_, i) => mk(i, i % 2 ? "A" : "B", "BAT", 8));
    expect(addPlayerError(sel, mk(50, "A", "BAT", 8))).toBe("Maximum of 8 Batters per team");
  });
  it("max 100 credits", () => { expect(teamRuleError(team((i) => (i < 6 ? "A" : "B"), 9.5))).toBe("Not enough credits left"); });
});
