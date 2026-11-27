import { describe, expect, it } from "vitest";
import { activePhotoBanners, ist } from "./home-banners";

// AUS v ENG banner prints "27 NOV, FRI 01:45 PM": it must stay until 1:45 PM IST, not 1:45 AM.
describe("AUS v ENG 27 Nov banner", () => {
  const b = [{ key: "aus-eng", url: "x", until: ist("2026-11-27T13:45:00") }];
  it("is still shown at 1:44 PM IST", () => {
    expect(activePhotoBanners(b, Date.parse("2026-11-27T13:44:00+05:30"))).toHaveLength(1);
  });
  it("drops out at the 1:45 PM IST start", () => {
    expect(activePhotoBanners(b, Date.parse("2026-11-27T13:45:00+05:30"))).toHaveLength(0);
  });
});
