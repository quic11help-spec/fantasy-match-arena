import { describe, expect, it } from "vitest";
import { chickenLadder } from "./casino-games";
describe("Chicken ladder matches original Come site", () => {
  it("easy", () => { const l = chickenLadder("easy"); expect(l.slice(0, 4)).toEqual([1.03, 1.08, 1.15, 1.22]); expect(l.at(-1)).toBe(19.6); expect(l).toHaveLength(19); });
  it("medium", () => { const l = chickenLadder("medium"); expect(l.slice(0, 3)).toEqual([1.15, 1.36, 1.64]); expect(l.at(-1)).toBe(1117.2); });
});
