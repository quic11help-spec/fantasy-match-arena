import { describe, it, expect } from "vitest";
import { vipLevel } from "./wagered";
describe("vipLevel", () => {
  it("new user is VIP0 needing ₹100", () => { expect(vipLevel(0)).toMatchObject({ lvl: 0, need: 100 }); });
  it("₹1,000 reaches VIP2", () => { expect(vipLevel(1000).lvl).toBe(2); });
  it("needs remaining to next level", () => { expect(vipLevel(20000)).toMatchObject({ lvl: 3, need: 10000, pct: 50 }); });
});
