import { expect, it } from "vitest";
import { normalizePlayerRole, playerPhoto, portraitCandidates, isSavedPlayerPhoto, usesWomenPortrait, savedSquadPlayer } from "./player-presentation";

it("recognizes keeper source abbreviations before batting labels", () => {
  for (const role of ["WK", "WK-Batsman", "Wicket Keeper Batter", "Wicketkeeper"]) expect(normalizePlayerRole(role)).toBe("WK");
  expect(normalizePlayerRole("Batsman")).toBe("BAT");
  expect(normalizePlayerRole("Bowling All-rounder")).toBe("AR");
  expect(normalizePlayerRole("BOWL")).toBe("BOWL");
  expect(normalizePlayerRole(undefined)).toBeUndefined();
  expect(normalizePlayerRole("unknown")).toBeUndefined();
});
it('keeps the saved match portrait ahead of generic name artwork', () => {
  expect(portraitCandidates('/__l5e/assets-v1/saved/banton.png', 'generic-banton', undefined, 'silhouette')).toEqual(['/__l5e/assets-v1/saved/banton.png', 'generic-banton', 'silhouette']);
  expect(isSavedPlayerPhoto('/__l5e/assets-v1/saved/banton.png')).toBe(true);
});
it('uses generic verified artwork before provider fallback and rejects provider shields', () => {
  expect(portraitCandidates('https://h.cricapi.com/img/players/123.jpg', 'saved', undefined, 'silhouette')[0]).toBe('saved');
  expect(portraitCandidates('https://h.cricapi.com/img/icon512.png', undefined, undefined, 'silhouette')).toEqual(['silhouette']);
});
it('uses female placeholders on women sides in saved cards and team selection', () => {
  expect(usesWomenPortrait('Sydney Sixers Women')).toBe(true);
  expect(usesWomenPortrait('SS-W')).toBe(true);
  expect(usesWomenPortrait('England')).toBe(false);
  expect(usesWomenPortrait(undefined, true)).toBe(true);
});
it('future team saves retain the verified squad photo and exact player identity', () => {
  expect(savedSquadPlayer({id:'source-123',name:'S Harper',side:'Australia',role:'WK',credits:8,image:'https://h.cricapi.com/img/players/123.jpg'})).toEqual({id:'source-123',name:'S Harper',side:'Australia',role:'WK',credits:8,image:'https://h.cricapi.com/img/players/123.jpg'});
  expect(savedSquadPlayer({id:'source-123',name:'S Harper',image:'https://h.cricapi.com/img/icon512.png'})).toEqual({id:'source-123',name:'S Harper'});
});
it("rejects the provider shield but preserves real player photos", () => {
  expect(playerPhoto("https://h.cricapi.com/img/icon512.png")).toBeUndefined();
  expect(playerPhoto("https://h.cricapi.com/img/icon512.png?w=48")).toBeUndefined();
  expect(playerPhoto("https://h.cricapi.com/img/players/123.jpg")).toBe("https://h.cricapi.com/img/players/123.jpg");
  expect(playerPhoto('/__l5e/assets-v1/missing/missing-placeholder.png')).toBeUndefined();
});