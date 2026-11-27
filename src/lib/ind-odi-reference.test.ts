import { describe, expect, it } from "vitest";
import { IND_ODI_REFERENCE, IND_ODI_TIERS, indOdiEntries, indOdiFirstTeam, indOdiResults, indOdiPresentation } from "./ind-odi-reference";
import { contribution } from "./contest-model";
import { tierAmount } from "./prize-breakup";

describe("owner IND–NZ ODI reference", () => {
  const entries = indOdiEntries("owner");
  const results = indOdiResults();
  it("owner keeps one ₹49 team (T2) in this old match", () => {
    const mine = entries.filter(e => e.userId === "owner");
    expect(mine.map(e => e.team)).toEqual(["T2"]);
    const r = results.find(x => x.entryId === mine[0]?.id);
    expect(r?.payout).toBe(49);
    expect(tierAmount(IND_ODI_TIERS, r?.rank ?? null)).toBe(49);
  });
  it("rank 2 T3 matches User868569, 1,356, Arshdeep C, Kohli VC and Latham", () => {
    const entry = entries[2];
    if (!entry) throw new Error("Missing entry");
    const team = indOdiFirstTeam(IND_ODI_REFERENCE.id, entry, ["India", "New Zealand"]);
    if (!team) throw new Error("Missing team");
    expect(team.entry).toMatchObject({ user: "User868569", code: "5UX5Y", team: "T3" });
    expect(team.entry.players).toHaveLength(11);
    expect(team.dreamIds).toHaveLength(10);
    expect(team.entry.players.find(p => p.id === team.entry.captain)?.name).toBe("A Singh");
    expect(team.entry.players.find(p => p.id === team.entry.viceCaptain)?.name).toBe("V Kohli");
    expect(team.entry.players.some(p => p.name === "M Santner")).toBe(false);
    expect(team.entry.players.map(p => [p.name, contribution(team.entry, p, team.scores)?.effective])).toEqual([
      ["T Seifert", 78], ["T Latham", 15], ["V Kohli", 249], ["S Gill", 65], ["G Phillips", 60],
      ["A Kamboj", 132], ["A Singh", 328], ["B Tickner", 87], ["K Jamieson", 62], ["J Duffy", 141], ["G Brar", 139],
    ]);
    const total = team.entry.players.reduce((s, p) => s + (contribution(team.entry, p, team.scores)?.effective ?? 0), 0);
    expect(total).toBe(1356);
  });
  it("rank 3 King T4 matches photo: 1,349, Singh C, Kohli VC, N Smith", () => {
    const entry = entries[0];
    if (!entry) throw new Error("Missing entry");
    const team = indOdiFirstTeam(IND_ODI_REFERENCE.id, entry, ["India", "New Zealand"]);
    if (!team) throw new Error("Missing team");
    expect(team.entry).toMatchObject({ user: "User430917", team: "T4" });
    expect(team.dreamIds).toHaveLength(10);
    expect(team.entry.players.find(p => p.id === team.entry.captain)?.name).toBe("A Singh");
    expect(team.entry.players.find(p => p.id === team.entry.viceCaptain)?.name).toBe("V Kohli");
    expect(team.entry.players.map(p => [p.name, contribution(team.entry, p, team.scores)?.effective])).toEqual([
      ["T Seifert", 78], ["V Kohli", 249], ["S Gill", 65], ["G Phillips", 60], ["M Santner", 16], ["N Smith", 54],
      ["A Singh", 328], ["A Kamboj", 132], ["B Tickner", 87], ["J Duffy", 141], ["G Brar", 139],
    ]);
    expect(results[0]).toMatchObject({ rank: 3, points: 1349, payout: 250000 });
  });
  it("rank 1 retains User194168 T6's original 1,358-point roster", () => {
    const entry = entries[1];
    if (!entry) throw new Error("Missing entry");
    const team = indOdiFirstTeam(IND_ODI_REFERENCE.id, entry, ["India", "New Zealand"]);
    if (!team) throw new Error("Missing team");
    expect(team.entry).toMatchObject({ user: "User194168", code: "HANJ4", team: "T6" });
    const total = team.entry.players.reduce((s, p) => s + (contribution(team.entry, p, team.scores)?.effective ?? 0), 0);
    expect(total).toBe(1358);
    expect(results[1]).toMatchObject({ rank: 1, points: 1358, payout: 1989920 });
  });
  it("presentation keeps saved ownership and does not modify original entries", () => {
    const contest = { id: IND_ODI_REFERENCE.id, private_testing: true, finalized_at: "2026-11-04", entries: entries.map(e => ({ ...e, user: "old" })) };
    const shown = indOdiPresentation(contest);
    expect(shown.entries[11]?.userId).toBe("owner");
    expect(shown.entries[0]?.userId).toBeUndefined();
    expect(shown.entries[0]?.user).toBe("User430917");
    expect(contest.entries[0]?.user).toBe("old");
  });
});
