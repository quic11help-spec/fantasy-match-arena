import { describe, expect, it } from "vitest";
import { originalGameSounds } from "./original-game-sounds";

describe("Limbo source sounds", () => {
  it("plays nothing on Bet, like the original", () => {
    expect(originalGameSounds["limbo"]?.bet).toBeUndefined();
  });
  it("follows a win with the original coin sound", () => {
    expect(originalGameSounds["limbo"]?.winCoin).toMatch(/coin-progressbar\.m4a$/);
  });
});
