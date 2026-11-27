import { describe, expect, it } from "vitest";
import { byRecent } from "./come-data";
import type { Match } from "@/components/come/MatchCard";

const m = (id: string, start: number, ended?: number) => ({ id, start, ...(ended ? { finishedAt: ended } : {}), day: "", time: "Completed", format: "T20", league: "", a: { code: "A", name: "A", flag: "IN" }, b: { code: "B", name: "B", flag: "IN" } }) as Match;
const h = 60 * 60_000;
describe("completed order", () => {
  it("the match that finished most recently comes first even if it started earlier", () => {
    const indNz = m("indnz", 0 + 100 * h, 110 * h);
    const mrw = m("mrw", 103 * h, 107 * h);
    expect([mrw, indNz].sort(byRecent).map((x) => x.id)).toEqual(["indnz", "mrw"]);
  });
  it("an old match frozen days later never jumps ahead of newer ones", () => {
    const old = m("old", 10 * h, 60 * h);
    const newer = m("newer", 40 * h, 45 * h);
    expect([old, newer].sort(byRecent).map((x) => x.id)).toEqual(["newer", "old"]);
  });
});
