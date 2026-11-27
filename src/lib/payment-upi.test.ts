import { describe, expect, it } from "vitest";
import { currentPaymentUpis } from "./payment-upi";

describe("current saved payment UPI", () => {
  it("shows only the newly saved UPI, not previous destinations", () => {
    expect(currentPaymentUpis(["current@bank"])).toEqual(["current@bank"]);
    expect(currentPaymentUpis(["replacement@bank"])).toEqual(["replacement@bank"]);
  });
  it("never supplies old fallback IDs when settings are unavailable or empty", () => {
    expect(currentPaymentUpis(undefined)).toEqual([]);
    expect(currentPaymentUpis(null)).toEqual([]);
    expect(currentPaymentUpis([])).toEqual([]);
  });
  it("removes blank and duplicate destinations", () => {
    expect(currentPaymentUpis(["current@bank", " current@bank ", " "])).toEqual(["current@bank"]);
  });
});