import { describe, expect, it } from "vitest";
import { STW_REFERENCE, stwEntries, stwResults, stwFirstTeam, stwTiers } from "./stw-reference";
import { contribution } from "./contest-model";
import { tierAmount } from "./prize-breakup";

describe("owner ST-W vs PS-W first rank", () => {
  it("owner User946734 (KYC1S) T1 is rank 1 with 1,172.5 pts and ₹7,74,016", () => {
    const owner = stwEntries("owner").filter(e => e.userId === "owner");
    expect(owner).toHaveLength(1);
    expect(owner[0]).toMatchObject({ user: "User946734", code: "KYC1S", team: "T1" });
    expect(stwResults()[0]).toMatchObject({ rank: 1, points: 1172.5, payout: 49 });
  });
  it("screenshot ranks 2-5 and prize tiers match", () => {
    expect(stwResults().map(r => [r.rank, r.points, r.payout])).toEqual([[1, 1172.5, 49], [2, 1162, 230000], [3, 1151.5, 120000], [4, 1148.5, 60000], [5, 1147.5, 30000]]);
    expect([1, 2, 3, 4, 5, 6].map(r => tierAmount(stwTiers(), r))).toEqual([49, 230000, 120000, 60000, 30000, 20000]);
  });
  it("team: Mooney C 296, Devine VC 211.5, total 1,172.5", () => {
    const entry = stwEntries("owner")[0]!;
    const team = stwFirstTeam(STW_REFERENCE.id, entry, ["Sydney Thunder Women", "Perth Scorchers Women"])!;
    const pts = team.entry.players.map(p => contribution(team.entry, p, team.scores)?.effective ?? NaN);
    expect(pts).toEqual([296, 74, 44, 67, 49, 211.5, 53, 78, 166, 47, 87]);
    expect(pts.reduce((a, b) => a + b, 0)).toBe(1172.5);
    expect(team.dreamIds).toHaveLength(9);
  });
});
