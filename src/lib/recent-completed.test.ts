import { expect, test } from "vitest";
import { recentCompleted } from "./come-data";
const mk = (iso: string) => ({ id: iso, format: "T20", league: "L", a: { code: "A", name: "A", flag: "IN" }, b: { code: "B", name: "B", flag: "IN" }, day: "Today", time: "x", start: Date.parse(iso) }) as never;
const now = Date.parse("2026-11-07T01:20:00+05:30");
test("hides completed matches older than 3 days", () => {
  const r = recentCompleted([mk("2026-11-01T18:30:00+05:30"), mk("2026-11-05T13:40:00+05:30")], now);
  expect(r.map((m: { id: string }) => m.id)).toEqual(["2026-11-05T13:40:00+05:30"]);
});
test("completed card shows real date, not Today", () => {
  expect((recentCompleted([mk("2026-11-05T13:40:00+05:30")], now)[0] as unknown as { day: string }).day).toBe("5 Nov");
});
