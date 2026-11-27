import { describe, expect, it } from "vitest";
import { isEnded, isDropped, matchFormat } from "./cricket.functions";

describe("match state", () => {
  it("treats a stated result as completed even if feed flag lags", () => {
    expect(isEnded({ matchStarted: true, matchEnded: false, status: "Abu Dhabi won by 7 runs" })).toBe(true);
    expect(isEnded({ matchStarted: true, status: "No result" })).toBe(true);
  });
  it("keeps a running or stumps match live", () => {
    expect(isEnded({ matchStarted: true, status: "Day 2: Stumps - Bangladesh trail by 268 runs" })).toBe(false);
    expect(isEnded({ matchStarted: true, status: "India need 20 runs in 12 balls" })).toBe(false);
  });
  it("derives format from name when feed omits it", () => {
    expect(matchFormat(undefined, "Afghanistan vs Zimbabwe, 1st Test")).toBe("TEST");
    expect(matchFormat("", "India vs NZ, 2nd ODI")).toBe("ODI");
    expect(matchFormat("t20", "x")).toBe("T20");
  });
});
import { hasBegun } from "./cricket.functions";
describe("rain delay", () => {
  it("delayed match with no score is not begun", () => expect(hasBegun({ matchStarted: true, status: "Start delayed due to wet outfield", score: [] })).toBe(false));
  it("match with score has begun", () => expect(hasBegun({ matchStarted: true, status: "Rain stops play", score: [{ r: 10 }] })).toBe(true));
});

describe("isDropped", () => {
  const now = Date.parse("2026-11-07T10:00:00Z");
  it("removes cancelled and abandoned matches", () => {
    expect(isDropped({ status: "Match abandoned due to rain", matchStarted: true, dateTimeGMT: "2026-11-07T08:00:00" }, now)).toBe(true);
    expect(isDropped({ status: "Match cancelled", dateTimeGMT: "2026-11-07T09:00:00" }, now)).toBe(true);
  });
  it("removes a delay with no ball 8h after start but keeps a short delay", () => {
    expect(isDropped({ matchStarted: true, status: "Start delayed due to rain", score: [], dateTimeGMT: "2026-11-07T01:00:00" }, now)).toBe(true);
    expect(isDropped({ matchStarted: true, status: "Start delayed due to rain", score: [], dateTimeGMT: "2026-11-07T08:00:00" }, now)).toBe(false);
  });
});
