import { describe, expect, it } from "vitest";
import { autoDreamTeam, shortName, isWomenMatch, type ContestEntry, type PlayerRole } from "./contest-model";
import { tierAmount, breakup } from "./prize-breakup";

const roster: [string, PlayerRole, string, number][] = [
  ["Tim Seifert", "WK", "NZ", 9], ["Sanju Samson", "WK", "IND", 4],
  ["Tilak Varma", "BAT", "IND", 89], ["Daryl Mitchell", "BAT", "NZ", 46], ["Glenn Phillips", "BAT", "NZ", 165], ["Rinku Singh", "BAT", "IND", 2], ["Devon Conway", "BAT", "NZ", 1],
  ["Axar Patel", "AR", "IND", 21], ["Abhishek Sharma", "AR", "IND", 32], ["Mitchell Santner", "AR", "NZ", 33],
  ["Jasprit Bumrah", "BOWL", "IND", 70], ["Matt Henry", "BOWL", "NZ", 60], ["Kuldeep Yadav", "BOWL", "IND", 50], ["Ish Sodhi", "BOWL", "NZ", 3],
];
const entry: ContestEntry = { id: "e", user: "U", code: "C", team: "T1", captain: "Tilak Varma", viceCaptain: "Glenn Phillips", players: roster.map(([name, role, side]) => ({ id: name, name, role, side })) };
const scores = roster.map(([name, , , pts]) => ({ name, pts }));

describe("team ground", () => {
  it("dream team keeps 11 players with at least one keeper and three bowlers", () => {
    const ids = autoDreamTeam([entry], scores);
    expect(ids).toHaveLength(11);
    expect(ids.filter((id) => roster.find((r) => r[0] === id)?.[1] === "WK").length).toBeGreaterThanOrEqual(1);
    expect(ids.filter((id) => roster.find((r) => r[0] === id)?.[1] === "BOWL").length).toBeGreaterThanOrEqual(3);
  });
  it("dream team picks the highest scorer", () => expect(autoDreamTeam([entry], scores)).toContain("Glenn Phillips"));
  it("dream team leaves out the lowest scorers", () => expect(autoDreamTeam([entry], scores)).not.toContain("Devon Conway"));
  it("short names use first initial", () => expect(shortName("Beth Patterson")).toBe("B Patterson"));
  it("women matches use -W team codes", () => expect(isWomenMatch({ a: { code: "BH-W", name: "", flag: "BH" }, b: { code: "AS-W", name: "", flag: "AS" } })).toBe(true));
  it("men matches are not women", () => expect(isWomenMatch({ a: { code: "IND", name: "India", flag: "IN" }, b: { code: "NZ", name: "New Zealand", flag: "NZ" } })).toBe(false));
  it("tied rank 2 teams both win the rank 2 amount", () => {
    const t = breakup("₹46 Lakhs", 117347);
    expect(tierAmount(t, 2)).toBe(t[1]?.amount);
  });
});
