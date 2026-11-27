import { describe, expect, it } from "vitest";
import { withSavedSchedule, withUpcomingWindow } from "@/lib/cricket.functions";

const row = (id: string, a: string, b: string, start: number, ended = false) =>
  ({ id, a: { name: a, code: a }, b: { name: b, code: b }, start, ended, day: "", time: "" }) as never;

describe("withSavedSchedule", () => {
  const now = Date.now();
  it("keeps future saved fixtures the backup feed does not list", () => {
    const out = withSavedSchedule([row("cb-1", "IND", "AUS", now)], [row("p-2", "ENG", "NZ", now + 20 * 864e5)]);
    expect(out.map((m: { id: string }) => m.id)).toEqual(["cb-1", "p-2"]);
  });
  it("drops saved duplicates, started and ended fixtures", () => {
    const out = withSavedSchedule(
      [row("cb-1", "IND", "AUS", now + 3600_000)],
      [row("p-1", "AUS", "IND", now + 2 * 3600_000), row("p-3", "SA", "WI", now - 3600_000), row("p-4", "SL", "BAN", now + 864e5, true)],
    );
    expect(out.map((m: { id: string }) => m.id)).toEqual(["cb-1"]);
  });
});

describe("withUpcomingWindow", () => {
  const now = Date.parse("2026-11-27T17:00:00Z");
  it("retains saved fixtures for exactly 30 days but not beyond the window", () => {
    const out = withUpcomingWindow([], [
      row("thirty", "IND", "AUS", now + 30 * 864e5),
      row("thirty-one", "ENG", "NZ", now + 31 * 864e5),
      row("past", "SA", "WI", now - 1),
      row("ended", "SL", "BAN", now + 864e5, true),
    ], now);
    expect(out.map((m: { id: string }) => m.id)).toEqual(["thirty"]);
  });
  it("does not resurrect a saved upcoming duplicate already returned live", () => {
    const live = { ...(row("fresh", "IND", "AUS", now + 3600_000) as object), time: "Live" } as never;
    const saved = row("old", "AUS", "IND", now + 2 * 3600_000);
    expect(withUpcomingWindow([live], [saved], now).map((m: { id: string }) => m.id)).toEqual(["fresh"]);
  });
});
