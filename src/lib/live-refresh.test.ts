import { expect, it } from "vitest";
import { LIVE_POINTS_REFRESH_MS, LIVE_POINTS_CACHE_MS } from "./live-refresh";
it("refreshes active live points every 8 seconds with a shorter 5-second server cache", () => {
  expect(LIVE_POINTS_REFRESH_MS).toBe(8000);
  expect(LIVE_POINTS_CACHE_MS).toBe(5000);
  expect(LIVE_POINTS_CACHE_MS).toBeLessThan(LIVE_POINTS_REFRESH_MS);
});
