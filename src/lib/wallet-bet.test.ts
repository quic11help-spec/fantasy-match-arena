import { describe, expect, it } from "vitest";
import { walletBet } from "./wallet-bet";

describe("remaining wallet stake", () => {
  it("caps doubled ₹200 at remaining ₹100", () => { expect(walletBet(200 * 2, 100)).toBe(100); });
  it("caps doubled ₹200 at remaining ₹120", () => { expect(walletBet(200 * 2, 120)).toBe(120); });
  it("doubles normally with enough funds", () => { expect(walletBet(50 * 2, 120)).toBe(100); });
  it("selects zero for an empty wallet", () => { expect(walletBet(400, 0)).toBe(0); });
  it("preserves remaining paise", () => { expect(walletBet(400, 120.45)).toBe(120.45); });
});