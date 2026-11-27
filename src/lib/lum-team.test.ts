import { expect, it } from "vitest";
import { lumEntries, lumFirstTeam, LUM_REFERENCE } from "./lum-reference";
import { contribution } from "./contest-model";

it("matches T14 screenshot's eleven effective values and total 884.5", () => {
  const original = lumEntries("owner")[0];
  if (!original) throw new Error("Missing first team");
  const ref = lumFirstTeam(LUM_REFERENCE.id, original, ["LBL", "PKA"]);
  if (!ref) throw new Error("Missing screenshot roster");
  const points = ref.entry.players.map(player => contribution(ref.entry, player, ref.scores)?.effective);
  expect(points).toEqual([25, 4, 61, 181.5, 81, 35, 50, 57, 82, 18, 290]);
  expect(points.reduce<number>((sum, n) => sum + (n ?? 0), 0)).toBe(884.5);
  expect(ref.entry.players.find(p => p.id === ref.entry.captain)?.name).toBe("R Trumpelmann");
  expect(ref.entry.players.find(p => p.id === ref.entry.viceCaptain)?.name).toBe("R Paudel");
  expect(ref.dreamIds).toHaveLength(9);
  expect(original.players).toEqual([]);
  expect(lumFirstTeam("other-contest", original, ["LBL", "PKA"])).toBeNull();
});