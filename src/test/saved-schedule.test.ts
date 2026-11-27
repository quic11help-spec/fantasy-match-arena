import { describe, expect, it } from "vitest";
import { withSavedSchedule } from "@/lib/cricket.functions";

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
