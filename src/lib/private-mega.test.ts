import { describe, expect, it } from "vitest";
import { buildPrivateMega, rankInField } from "./private-mega";
describe("private mega field ranks", () => {
  it("limits opponents to 200 without dropping field entries", () => {
    const roles = ["WK", "WK", ...Array(8).fill("BAT"), ...Array(6).fill("AR"), ...Array(6).fill("BOWL")] as const;
    const pool = roles.map((role, i) => ({ id: `p${i}`, name: `Player ${i}`, role, side: i % 2 ? "IND" : "NZ" }));
    const preview = buildPrivateMega([], pool, pool.map((p, i) => ({ name: p.name, pts: i * i + i })), 6000, 300);
    expect(preview.entries).toHaveLength(200);
    expect(preview.simulation.scoreCounts.reduce((sum, [, n]) => sum + n, 0)).toBe(6000);
    expect(preview.entries.every((e) => e.players.length === 11 && e.captain !== e.viceCaptain)).toBe(true);
  });
  it("counts the entire 600,000-entry field, not the 300 visible teams", () => {
    const counts = new Map([[500, 100000], [400, 499899], [300, 100], [200, 1]]);
    expect(rankInField(200, counts)).toBe(600000);
    expect(rankInField(300, counts)).toBe(599900);
  });
  it("gives tied API points the same competition rank", () => {
    expect(rankInField(400, new Map([[500, 100000], [400, 499900], [200, 100]]))).toBe(100001);
  });
});describe("private mega visible ranks and owned winning", () => {
  const roles = ["WK", "WK", ...Array(8).fill("BAT"), ...Array(6).fill("AR"), ...Array(6).fill("BOWL")] as const;
  const pool = roles.map((role, i) => ({ id: `p${i}`, name: `Player ${i}`, role, side: i % 2 ? "IND" : "NZ" }));
  const scores = pool.map((p, i) => ({ name: p.name, pts: (i * 7) % 23 }));
  const pick = (ids: number[]) => ids.flatMap((i) => pool[i] ? [pool[i]] : []);
  const owned = [{ id: "own", user: "Me", code: "ME", team: "T1", userId: "me", players: pick([0, 2, 3, 4, 5, 10, 11, 12, 16, 17, 18]), captain: "p11", viceCaptain: "p17" }];
  const preview = buildPrivateMega(owned, pool, scores, 60000, 300, 400000);
  it("keeps owned teams plus 200 opponents and genuine tied ranks", () => {
    expect(preview.entries).toHaveLength(201);
    const counts = new Map(preview.simulation.scoreCounts);
    expect(preview.results.every((r) => r.rank === rankInField(r.points ?? 0, counts))).toBe(true);
  });
  it("does not force the owned team into rank one for a requested prize", () => {
    expect(preview.results.find((r) => r.entryId === "own")?.rank).toBeGreaterThan(1);
  });
  it("labels a 60,000-team ₹49 field prize pool as ₹23.52 Lakhs", () => {
    expect(preview.prize).toBe("₹23.52 Lakhs");
  });
  it("uses each mega's configured entry fee and pool", () => {
    const result = buildPrivateMega(owned, pool, scores, 10000, 100, undefined, { totalTeams: 10000, entryFee: 99, poolPercent: 80 });
    expect(result.prize).toBe("₹7.92 Lakhs");
    expect(result.entries).toHaveLength(101);
    expect(result.simulation.scoreCounts.reduce((sum, [, count]) => sum + count, 0)).toBe(10000);
  });
});
