import { describe, it, expect } from "vitest";
import { canDeclare, isSequence, isSet, deadwoodPoints, type Card } from "./rummy";
const c = (r: number, s: number, k = 0): Card => ({ r, s, id: `${k}${s}${r}` });
describe("rummy", () => {
  it("A-2-3 and Q-K-A same suit are sequences", () => { expect(isSequence([c(1,0),c(2,0),c(3,0)])).toBe(true); expect(isSequence([c(12,0),c(13,0),c(1,0)])).toBe(true); });
  it("set needs different suits", () => { expect(isSet([c(7,0),c(7,1),c(7,2)])).toBe(true); expect(isSet([c(7,0),c(7,0,1),c(7,2)])).toBe(false); });
  it("valid 13-card hand declares", () => expect(canDeclare([c(1,0),c(2,0),c(3,0),c(4,1),c(5,1),c(6,1),c(9,0),c(9,1),c(9,2),c(11,3),c(12,3),c(13,3),c(1,3)])).toBe(true));
  it("no sequence cannot declare", () => expect(canDeclare([c(2,0),c(2,1),c(2,2),c(5,0),c(5,1),c(5,2),c(8,0),c(8,1),c(8,2),c(11,0),c(11,1),c(11,2),c(11,3)])).toBe(false));
  it("deadwood capped at 80", () => expect(deadwoodPoints([c(13,0),c(12,1),c(11,2),c(10,3),c(13,1),c(12,2),c(11,3),c(1,0),c(1,1),c(9,2),c(8,3),c(6,0),c(4,1)])).toBeLessThanOrEqual(80));
});
