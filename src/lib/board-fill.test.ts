import { describe, expect, it } from "vitest";
import { shownFilled, boardNames } from "./board-fill";
const c = (filled: number, entries = 0) => ({ total_spots: 380103, entries: Array.from({ length: entries }, (_, i) => ({ id: String(i) })), payout_config: { board: { filled, names: [{ user: "User1", team: "T1" }] } } }) as never;
describe("board fill", () => {
  it("adds board count to real entries", () => expect(shownFilled(c(316000, 2))).toBe(316002));
  it("never exceeds total spots", () => expect(shownFilled(c(999999))).toBe(380103));
  it("lists board names", () => expect(boardNames(c(1)).length).toBe(1));
});
