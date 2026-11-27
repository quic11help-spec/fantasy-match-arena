import { describe, expect, it, vi } from "vitest";
import { QueryClient } from "@tanstack/react-query";
vi.mock("./contests.functions", () => ({ getContests: vi.fn() }));
import { cachedContest, contestQuery, contestsQuery, warmMatchContests } from "./contest-queries";
import { getContests } from "./contests.functions";
import type { Contest } from "./contest-model";

describe("contest navigation caching", () => {
  it("reuses fetched match contests for team navigation without a second request", async () => {
    const client = new QueryClient();
    const contest = { id: "saved-contest", match_key: "IND-NZ" } as Contest;
    vi.mocked(getContests).mockResolvedValueOnce([contest]);
    await warmMatchContests(client, "IND-NZ");
    expect(await client.ensureQueryData(contestQuery("saved-contest"))).toEqual(contest);
    expect(vi.mocked(getContests)).toHaveBeenCalledTimes(1);
    client.clear();
  });
  it("does not reuse another match's contest when looking up an ID", () => {
    const client = new QueryClient();
    client.setQueryData(contestsQuery("IND-NZ").queryKey, [{ id: "first" } as Contest]);
    expect(cachedContest(client, "other")).toBeUndefined();
    client.clear();
  });
});