import { it, expect } from "vitest";
import { accountHistoryReference } from "./account-history-reference";
it("7489054877 completed list: 12 cards, display wins ₹267/₹49/₹49/₹30/₹517", () => {
  const h = accountHistoryReference("a5d1213e-82ed-4008-b621-88a23283ac3e");
  expect(h).toHaveLength(12);
  expect(h.filter((m) => m.won).map((m) => m.won)).toEqual(["₹267", "₹49", "₹49", "₹30", "₹517"]);
  expect(h.every((m) => m.time === "Completed")).toBe(true);
});
