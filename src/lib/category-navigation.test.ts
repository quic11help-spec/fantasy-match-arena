import { describe, expect, it } from "vitest";
import { isCategoryActive } from "./category-navigation";

describe("category destinations", () => {
  it("keeps Casino selected inside its games", () => {
    expect(isCategoryActive("/casino/play/dice", "/casino")).toBe(true);
    expect(isCategoryActive("/casino/play/dice", "/games")).toBe(false);
  });
  it("keeps original Casino selected for legacy native-game links", () => {
    expect(isCategoryActive("/games/play/aviator", "/games")).toBe(false);
    expect(isCategoryActive("/games/play/aviator", "/casino")).toBe(true);
    expect(isCategoryActive("/games/play/limbo", "/casino")).toBe(true);
    expect(isCategoryActive("/games/play/ludo", "/games")).toBe(true);
  });
  it("preserves My Matches selection without matching unrelated prefixes", () => {
    expect(isCategoryActive("/my-matches", "/home")).toBe(true);
    expect(isCategoryActive("/games-other", "/games")).toBe(false);
  });
});