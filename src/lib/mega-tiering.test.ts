import { describe, expect, it } from "vitest";
import { INDIA_MEGA, megaPrize, withMega, WBBL_MEGA } from "@/lib/come-data";
import type { Match } from "@/components/come/MatchCard";

const mk = (id: string, a: [string, string], b: [string, string], league = "Some Series", start = Date.now() + 3600_000): Match =>
  ({ id, format: "T20", league, a: { code: a[0], name: a[1], flag: "" }, b: { code: b[0], name: b[1], flag: "" }, day: "Today", time: "8:00 PM", start }) as unknown as Match;

describe("Mega tiering", () => {
  it("gives India the headline Mega", () => {
    expect(megaPrize("u-nzind-o3", true)).toBe(INDIA_MEGA);
    expect(INDIA_MEGA).toBe("₹2.41 Crores");
  });
  it("keeps every other Mega small and tidy (₹40-75 Lakhs in ₹5 steps)", () => {
    for (const id of ["u-paksl-t1", "u-auseng-o1", "u-tri-final", "c0a", "reference-utt-aba-nov7"]) {
      const label = megaPrize(id, false);
      const n = Number(label.replace(/[^\d.]/g, ""));
      expect(label).toMatch(/^₹\d+ Lakhs$/);
      expect(n).toBeGreaterThanOrEqual(40);
      expect(n).toBeLessThanOrEqual(75);
      expect(n % 5).toBe(0);
    }
  });
  it("never lets another fixture out-mega India", () => {
    const lakhs = (label: string) => (label.includes("Crores") ? Number(label.replace(/[^\d.]/g, "")) * 100 : Number(label.replace(/[^\d.]/g, "")));
    for (const id of ["u-paksl-t1", "u-auseng-o1", "u-auseng-t3", "u-tri-final"]) {
      expect(lakhs(megaPrize(id, false))).toBeLessThan(lakhs(INDIA_MEGA));
    }
  });
  it("keeps WBBL on its own fixed Mega and later fixtures on 'soon'", () => {
    const list = withMega(
      [
        mk("wbbl1", ["SS-W", "Sydney Sixers Women"], ["ST-W", "Sydney Thunder Women"], "Womens Big Bash League 2026"),
        mk("far1", ["NZ", "New Zealand"], ["IND", "India"], "IND in NZ, 5 ODIs, 2026 · 5th ODI", Date.now() + 10 * 86400_000),
      ],
      Date.now(),
    );
    expect(list[0]!.prize).toBe(WBBL_MEGA);
    expect(list[1]!.prize).toBe("soon");
  });
});
