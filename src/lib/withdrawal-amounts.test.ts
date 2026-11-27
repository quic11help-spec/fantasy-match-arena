import { expect, it } from "vitest";
import { withdrawAmounts, withdrawalAmountsForUser } from "./come-data";

it("offers a ₹5,00,000 withdrawal amount", () => {
  expect(withdrawAmounts).toContain(500000);
});

it("offers ₹50,000, ₹1,00,000 and ₹2,00,000 withdrawal amounts", () => {
  expect(withdrawAmounts).toContain(50000);
  expect(withdrawAmounts).toContain(100000);
  expect(withdrawAmounts).toContain(200000);
});

it("no longer offers ₹5,000, ₹10,000 or ₹20,000 withdrawal amounts", () => {
  expect(withdrawAmounts).not.toContain(5000);
  expect(withdrawAmounts).not.toContain(10000);
  expect(withdrawAmounts).not.toContain(20000);
});

it("tops out at ₹20 Lakh — no ₹30 Lakh option", () => {
  expect(Math.max(...withdrawAmounts)).toBe(2000000);
  expect(withdrawAmounts).not.toContain(3000000);
});

it("offers ₹4 lakh only to the requested 7489054877 account", () => {
  const amounts = withdrawalAmountsForUser("a5d1213e-82ed-4008-b621-88a23283ac3e");
  expect(amounts).toContain(400000);
  expect(amounts.indexOf(400000)).toBe(amounts.indexOf(200000) + 1);
});

it("does not offer ₹4 lakh to other accounts or before identity resolves", () => {
  expect(withdrawalAmountsForUser("1a6dc5f3-4f39-49d4-9062-40753f2014b0")).not.toContain(400000);
  expect(withdrawalAmountsForUser()).not.toContain(400000);
});
