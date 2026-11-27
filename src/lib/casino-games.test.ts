import { describe, it, expect } from "vitest";
import { casinoGame, minesMultiplier, diceMultiplier, slotPayout, updownPayout } from "./casino-games";
describe("free casino games", () => {
  it("rejects inherited properties as game identities", () => { expect(casinoGame("constructor")).toBeUndefined(); expect(casinoGame("mines")?.mode).toBe("mines"); });
  it("does not award incomplete reels", () => { expect(slotPayout([])).toBe(0); expect(slotPayout(["💎", "💎"])).toBe(0); });
  it("mines: 1 safe pick with 3 mines ≈ 1.10x", () => expect(minesMultiplier(1, 3)).toBe(1.1));
  it("dice under 50 pays 1.94x", () => expect(diceMultiplier(50)).toBe(1.94));
  it("three diamonds pay 20x, no match 0", () => { expect(slotPayout(["💎","💎","💎"])).toBe(20); expect(slotPayout(["💎","🍋","⭐"])).toBe(0); });
  it("7 pays 5x on seven only", () => { expect(updownPayout(7, "seven")).toBe(5); expect(updownPayout(7, "up")).toBe(0); expect(updownPayout(9, "up")).toBe(2); });
});
