import { describe, it, expect } from "vitest";
import { validUserTeam } from "./contest-model";
const mk = (n: number, side = "A", role = "BAT") => Array.from({ length: n }, (_, i) => ({ id: `${side}${i}`, name: `P${i}`, role, side, credits: 10 })) as never[];
describe("user team rule", () => {
  it("rejects 11 players all from one team and one role (original app limits)", () => expect(validUserTeam(mk(11))).toBe(false));
  it("still needs exactly 11", () => expect(validUserTeam(mk(10))).toBe(false));
});
