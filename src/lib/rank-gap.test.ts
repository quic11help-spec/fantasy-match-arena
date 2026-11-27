import { describe, expect, it } from "vitest";
import { buildPrivateMega } from "./private-mega";
const roles = ["WK","WK","BAT","BAT","BAT","BAT","BAT","BAT","AR","AR","AR","AR","BOWL","BOWL","BOWL","BOWL","BOWL","BOWL","BAT","AR","BOWL","BAT"] as const;
const pool = roles.map((role, i) => ({ id: `p${i}`, name: `Player ${i}`, role, side: i % 2 ? "A" : "B" })) as never[];
const scores = roles.map((_, i) => ({ name: `Player ${i}`, pts: 5 + i * 7 }));
describe("visible ranks", () => {
  it("top 30 ranks are consecutive in a 95,120 field (no jump like #2 → #561)", () => {
    const r = buildPrivateMega([], pool, scores, 95120, 200, undefined, { totalTeams: 95120, entryFee: 49, poolPercent: 80 }, 200, 30);
    const ranks = r.results.slice(0, 30).map((x) => x.rank);
    ranks.forEach((rank, i) => expect(rank).toBeLessThanOrEqual(i + 1));
    expect(Object.values(r.fieldWeights).reduce((a, b) => a + b, 0)).toBe(95120);
  });
});
