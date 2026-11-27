import { describe, it, expect } from "vitest";
import { playerPortrait } from "./player-portraits";
describe("player photos apply automatically by name", () => {
  it('reuses all eight supplied HB-W PS-W faces by full and short name', () => {
    for (const [short, full] of [['L Lee','Lizelle Lee'],['M Green','Maddy Green'],['H Graham','Heather Graham'],['S Devine','Sophie Devine'],['C Henry','Chinelle Henry'],['N Carey','Nicola Carey'],['A King','Alana King'],['L Smith','Linsey Smith']]) {
      expect(playerPortrait(short ?? '')).toBeTruthy();
      expect(playerPortrait(short ?? '')).toBe(playerPortrait(full ?? ''));
    }
  });
  it("finds a saved photo for the full name of a player", () => {
    expect(playerPortrait("Kieron Pollard")).toBe(playerPortrait("K Pollard"));
    expect(playerPortrait("Kieron Pollard")).toBeTruthy();
  });
  it("unknown player has no photo", () => { expect(playerPortrait("Zzz Nobody")).toBeUndefined(); });
  it('reuses uploaded Donald and Shadab portraits by short and full names',()=>{
    expect(playerPortrait('A Donald')).toBeTruthy();
    expect(playerPortrait('Aneurin Donald')).toBe(playerPortrait('A Donald'));
    expect(playerPortrait('S Khan')).toBeTruthy();
    expect(playerPortrait('Shadab Khan')).toBe(playerPortrait('S Khan'));
  });
});
