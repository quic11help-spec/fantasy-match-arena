import { describe, expect, it } from "vitest";
import { contestReturnMatch } from "./contest-navigation";
import { megaKey } from "./mega";
import type { Match } from "@/components/come/MatchCard";

describe("contest back navigation", () => {
  const match: Match = {
    id: "display",
    a: { code: "IND", name: "India", flag: "IN" },
    b: { code: "NZ", name: "New Zealand", flag: "NZ" },
    format: "ODI",
    league: "NZ vs IND",
    day: "13 Nov",
    time: "Completed",
    start: 1794535200000,
    matchKey: "outdated-display-key",
  };
  it("returns to the saved contest even when its display key or date differs", () => {
    const returned = contestReturnMatch({
      match,
      match_key: "owner-nz-ind-nov13-reference",
      provider_id: null,
    });
    expect(megaKey(JSON.parse(JSON.stringify(returned)))).toBe("owner-nz-ind-nov13-reference");
  });
  it("preserves the provider identity on live team exits", () => {
    expect(
      contestReturnMatch({ match, match_key: "saved-live", provider_id: "real-provider" })
        .providerId,
    ).toBe("real-provider");
  });
});
