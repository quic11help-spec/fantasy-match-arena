import { expect, it, vi } from "vitest";
import type { Contest } from "./contest-model";
import { matchSettlements, settleMatch } from "./settlement";

function contest(id: string, amount = 49): Contest {
  return {
    id,
    provider_id: "match",
    match_key: "match",
    match: { id: "match" } as Contest["match"],
    title: "Guaranteed",
    prize: "",
    entry_fee: 49,
    total_spots: 2,
    private_testing: true,
    finalized_at: "2026-11-07",
    entries: [
      {
        id: "saved",
        userId: "one",
        user: "One",
        code: "",
        team: "T1",
        players: [],
        captain: "",
        viceCaptain: "",
      },
      {
        id: "mega-1",
        userId: "synthetic",
        user: "Field",
        code: "",
        team: "T1",
        players: [],
        captain: "",
        viceCaptain: "",
      },
    ],
    final_snapshot: {
      points: [],
      results: [
        { entryId: "saved", points: 1186, rank: 1, payout: amount },
        { entryId: "mega-1", points: 100, rank: 2, payout: 49 },
      ],
      presentationPayouts: { one: { saved: 999 } },
      dreamPlayerIds: [],
      capturedAt: "now",
    },
  };
}

it("aggregates frozen public and private saved payouts, never presentation payouts or synthetic users", () => {
  const publicContest = { ...contest("public", 596320), private_testing: false };
  expect(matchSettlements([publicContest, contest("private")])).toEqual([
    { userId: "one", amount: 596369, teams: 2, contests: 2, match: { id: "match" } },
  ]);
});

it("reports returned credit errors and permits the same frozen result to be retried", async () => {
  const credit = vi
    .fn()
    .mockResolvedValueOnce({ error: new Error("offline") })
    .mockResolvedValue({ error: null });
  await expect(settleMatch([contest("one")], credit)).rejects.toThrow("pending");
  await expect(settleMatch([contest("one")], credit)).resolves.toBeUndefined();
  expect(credit).toHaveBeenCalledTimes(2);
  expect(credit.mock.calls[0]?.[0]).toEqual(credit.mock.calls[1]?.[0]);
});
it("does not settle saved account entries from a simulated field", () => {
  const simulated = contest("simulated", 1888688);
  simulated.payout_config = {
    totalTeams: 1000,
    entryFee: 49,
    poolPercent: 80,
    privateFieldWeights: { saved: 1 },
  };
  expect(matchSettlements([simulated])).toEqual([]);
});
