import { describe, it, expect } from "vitest";
import { gameFor } from "./LiveTiles";
describe("gameFor", () => {
  it("opens the exact built game", () => { expect(gameFor("Limbo")).toBe("limbo"); expect(gameFor("Aviator")).toBe("aviator"); expect(gameFor("Mines")).toBe("mines"); });
  it("never opens Chicken for Chicken Road2", () => expect(gameFor("Chicken Road2")).toBeNull());
  it("unbuilt games return null", () => { expect(gameFor("Ludo")).toBeNull(); expect(gameFor("7UP 7DOWN")).toBeNull(); });
});
