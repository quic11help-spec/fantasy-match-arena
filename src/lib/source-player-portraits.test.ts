import { describe, expect, it } from "vitest";
import { playerPortrait } from "./player-portraits";
import savedFletcher from "@/assets/uab-players/a-fletcher.png.asset.json";
describe("original player artwork fallback", () => {
  it("resolves original full names without replacing saved screenshot aliases", () => {
    // The import contains a transparent missing-placeholder, not a recovered face.
    expect(playerPortrait("Romario Shepherd")).toBeUndefined();
    expect(playerPortrait("R Shepherd")).toBe(playerPortrait("Romario Shepherd"));
    expect(playerPortrait("A Fletcher")).toBe(savedFletcher.url);
    expect(playerPortrait("Unknown Cricketer")).toBeUndefined();
  });
});
