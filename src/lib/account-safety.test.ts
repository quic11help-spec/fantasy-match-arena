import { describe, expect, it } from "vitest";
import { assertActiveAccount, cleanSuspensionReason, normalizeHeadOfficePhone } from "./account-safety";

function context(suspendedAt: string | null, error: string | null = null) {
  return {
    userId: "user-1",
    supabase: {
      from: () => ({
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({ data: error ? null : { suspended_at: suspendedAt }, error: error ? new Error(error) : null }),
          }),
        }),
      }),
    },
  };
}

describe("account suspension rules", () => {
  it("blocks a suspended account before a protected action", async () => {
    await expect(assertActiveAccount(context("2026-11-29T07:00:00Z"))).rejects.toThrow("Account suspended");
  });
  it("allows an active account and preserves its access", async () => {
    await expect(assertActiveAccount(context(null))).resolves.toBeUndefined();
  });
  it("accepts only a usable 10–15 digit Head Office number", () => {
    expect(normalizeHeadOfficePhone("+91 98765 43210")).toBe("919876543210");
    expect(normalizeHeadOfficePhone("123")).toBe("");
  });
  it("requires a reason when suspending but supplies a reactivation audit reason", () => {
    expect(() => cleanSuspensionReason(" ", true)).toThrow("Enter a suspension reason");
    expect(cleanSuspensionReason("Suspicious wallet activity", true)).toBe("Suspicious wallet activity");
    expect(cleanSuspensionReason("", false)).toBe("Account reactivated by admin");
  });
});
