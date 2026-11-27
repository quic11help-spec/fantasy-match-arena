import { describe, it, expect } from "vitest";
import { snakesMove, ludoTarget, ringSquare } from "./board-games";
describe("board games", () => {
  it("ladder at 4 climbs to 14", () => expect(snakesMove(1, 3)).toBe(14));
  it("snake at 98 drops to 78", () => expect(snakesMove(95, 3)).toBe(78));
  it("overshooting 100 stays put", () => expect(snakesMove(97, 5)).toBe(97));
  it("yard token needs a 6", () => { expect(ludoTarget(0, 5, [5])).toBeNull(); expect(ludoTarget(0, 6, [6])).toBe(1); });
  it("finish needs exact roll", () => { expect(ludoTarget(54, 4, [4])).toBeNull(); expect(ludoTarget(54, 3, [3])).toBe(57); });
  it("computer starts half a lap away", () => expect(ringSquare(1, 26)).toBe(27));
});
