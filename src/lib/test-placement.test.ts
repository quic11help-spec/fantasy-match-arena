import { describe, expect, it } from "vitest";
import { buildPrivateMega } from "./private-mega";
import { placeTeams, placementOptions, removeTeam } from "./test-placement";
import type { Contest } from "./contest-model";

const roles = ["WK", "WK", ...Array(8).fill("BAT"), ...Array(6).fill("AR"), ...Array(6).fill("BOWL")] as const;
const pool = roles.map((role, i) => ({ id: `p${i}`, name: `Player ${i}`, role, side: i % 2 ? "IND" : "NZ" }));
const scores = pool.map((p, i) => ({ name: p.name, pts: (i * 7) % 23 }));
const config = { totalTeams: 6000, entryFee: 49, poolPercent: 80 };
const mega = buildPrivateMega([], pool, scores, 6000, 300, undefined, config);
const contest: Contest = {
  id: "c1", match_key: "k", provider_id: "x", match: { id: "m", format: "T20", league: "L", a: { code: "IND", name: "India", flag: "IN" }, b: { code: "NZ", name: "New Zealand", flag: "NZ" }, day: "30 Oct", time: "12:30 PM" },
  title: "Guaranteed", prize: mega.prize, entry_fee: 49, total_spots: 6000, entries: mega.entries, private_testing: true, payout_config: config,
  final_snapshot: { points: scores, results: mega.results, dreamPlayerIds: [], capturedAt: "", simulation: mega.simulation }, finalized_at: "2026-10-30",
};
let seed = 7;
const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };

describe("admin test team placement", () => {
  it("puts two teams of the same user at rank 1 with automatic username and T1/T2", () => {
    const next = placeTeams(contest, { userId: "u1", user: "Rahul", count: 2, from: 1, to: 1 }, random);
    const mine = next.entries.filter((e) => e.userId === "u1");
    expect(mine.map((e) => e.team).sort()).toEqual(["T1", "T2"]);
    expect(mine.every((e) => e.user === "Rahul")).toBe(true);
    const ranks = mine.map((e) => next.final_snapshot!.results.find((r) => r.entryId === e.id)?.rank);
    expect(ranks).toEqual([1, 1]);
  });
  it("choosing the ₹49 winning band gives a ₹49-tier rank and keeps the field size", () => {
    const band = placementOptions(contest).find((b) => b.amount === 49)!;
    const next = placeTeams(contest, { userId: "u2", user: "Aman", count: 1, from: band.from, to: band.to }, random);
    const id = next.entries.find((e) => e.userId === "u2")!.id;
    const r = next.final_snapshot!.results.find((x) => x.entryId === id)!;
    expect(r.rank).toBeGreaterThanOrEqual(band.from);
    expect(r.rank).toBeLessThanOrEqual(band.to);
    expect(next.final_snapshot!.simulation!.scoreCounts.reduce((s, [, n]) => s + n, 0)).toBe(6000);
  });
  it("removing a placed team restores the field size", () => {
    const next = placeTeams(contest, { userId: "u3", user: "Ravi", count: 1, from: 1, to: 1 }, random);
    const back = removeTeam(next, next.entries.find((e) => e.userId === "u3")!.id);
    expect(back.entries.some((e) => e.userId === "u3")).toBe(false);
    expect(back.final_snapshot!.simulation!.scoreCounts.reduce((s, [, n]) => s + n, 0)).toBe(6000);
  });
});

describe("exclusive rank placement", () => {
  it("placing a user at rank 1 makes that team the only #1 and keeps the field size", () => {
    const next = placeTeams(contest, { userId: "u9", user: "Boss", count: 1, from: 1, to: 1 }, random);
    const id = next.entries.find((e) => e.userId === "u9")!.id;
    const ones = next.final_snapshot!.results.filter((r) => r.rank === 1);
    expect(ones.map((r) => r.entryId)).toEqual([id]);
    expect(next.final_snapshot!.simulation!.scoreCounts.reduce((s, [, n]) => s + n, 0)).toBe(6000);
  });
});
