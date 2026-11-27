import { describe, expect, it } from "vitest";
import { txNotice, type Tx } from "./my-tx";

const base: Tx = { id: "1", kind: "withdraw", amount: 100000, status: "rejected", method: "bank", created_at: "2026-11-07T00:00:00Z", details: null };

describe("txNotice", () => {
  it("shows the limit reason with current credit line, new limit and fee", () => {
    const n = txNotice({ ...base, details: { fee: 500, reason: "limit", limit: 5000000, current_limit: 500000 } });
    expect(n?.title).toBe("Withdrawal rejected");
    expect(n?.body).toContain("current receiving limit is ₹5,00,000");
    expect(n?.body).toContain("withdraw up to that amount");
    expect(n?.body).toContain("raise your bank limit to ₹50,00,000");
    expect(n?.body).toContain("limit increase fee of ₹500");
    expect(n?.fee).toBe(500);
  });

  it("keeps the bank KYC text when no limit reason is saved", () => {
    const n = txNotice({ ...base, details: { fee: 50 } });
    expect(n?.body).toContain("KYC verification");
    expect(n?.body).not.toContain("limit");
  });

  it("ignores a limit reason without a positive limit", () => {
    const n = txNotice({ ...base, details: { fee: 50, reason: "limit", limit: 0 } });
    expect(n?.body).toContain("KYC verification");
  });
});
