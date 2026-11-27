import { describe, expect, it } from "vitest";
import { ABD_REFERENCE, ABD_TIERS, abdEntries, abdFirstTeam, abdResults } from "./abd-reference";
import { contribution } from "./contest-model";
import { tierAmount } from "./prize-breakup";

describe("owner ABD vs EMB first rank", () => {
  it("owner User930167 (IB090) T1 is rank 1 with 1,064.5 pts and now shows ₹49", () => {
    const mine = abdEntries("owner").filter(e => e.userId === "owner");
    expect(mine).toHaveLength(1);
    expect(mine[0]).toMatchObject({ user: "User930167", code: "IB090", team: "T1" });
    expect(abdResults()[0]).toMatchObject({ rank: 1, points: 1064.5, payout: 49 });
    expect(ABD_REFERENCE.spots).toBe(36921);
    expect(abdResults().find(r => r.rank === 2)?.payout).toBe(45000);
    expect(abdResults()).toHaveLength(15);
  });
  it("prize ladder matches the screenshots", () => {
    expect([1, 2, 3, 4, 5, 6, 14, 3630, 3631, 21694].map(r => tierAmount(ABD_TIERS, r))).toEqual([49, 45000, 20000, 10000, 6000, 4000, 800, 60, 49, 49]);
    expect(ABD_TIERS[0]?.wasAmount).toBeUndefined();
    const last = ABD_TIERS[ABD_TIERS.length - 1]!;
    expect(last.to - (last.wasTo ?? 0)).toBe(11264);
  });
  it("team: Z Khan C 172, A Tariq VC 148.5, total 1,064.5, 10 in Dream Team", () => {
    const team = abdFirstTeam(ABD_REFERENCE.id, abdEntries("owner")[0]!, ["Emirates Blues", "Abu Dhabi"])!;
    const pts = team.entry.players.map(p => contribution(team.entry, p, team.scores)?.effective ?? NaN);
    expect(pts).toEqual([80, 65, 36, 120, 172, 148.5, 69, 62, 63, 132, 117]);
    expect(pts.reduce((a, b) => a + b, 0)).toBe(1064.5);
    expect(team.dreamIds).toHaveLength(10);
  });
});
