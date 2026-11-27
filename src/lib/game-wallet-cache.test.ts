import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";
import { syncGameWallet } from "./game-wallet-cache";

describe("one server wallet across game screens", () => {
  it("applies cash-out balance without changing withdrawable or history records", () => {
    const qc = new QueryClient();
    qc.setQueryData(["profile"], { balance: 90, withdrawable: 50 });
    qc.setQueryData(["casino-history", "aviator"], [{ id: "settled" }]);
    syncGameWallet(qc, { balance: 115.25, win: 25.25 }, "aviator");
    expect(qc.getQueryData(["profile"])).toEqual({ balance: 115.25, withdrawable: 50 });
    expect(qc.getQueryState(["casino-history", "aviator"])?.isInvalidated).toBe(true);
    expect(qc.getQueryData(["casino-history", "aviator"])).toEqual([{ id: "settled" }]);
  });

  it("never invents a balance for a loss response without balance", () => {
    const qc = new QueryClient();
    qc.setQueryData(["profile"], { balance: 90 });
    syncGameWallet(qc, { crash: true, win: 0 }, "chicken");
    expect(qc.getQueryData(["profile"])).toEqual({ balance: 90 });
    expect(qc.getQueryState(["profile"])?.isInvalidated).toBe(true);
  });

  it("discards an in-flight older profile read before publishing a settled balance", async () => {
    const qc = new QueryClient();
    qc.setQueryData(["profile"], { balance: 100 });
    let finish: ((value: { balance: number }) => void) | undefined;
    const pending = qc.fetchQuery({ queryKey: ["profile"], staleTime: 0,
      queryFn: () => new Promise<{ balance: number }>(resolve => { finish = resolve; }) }).catch(() => null);
    syncGameWallet(qc, { balance: 120 }, "wheel");
    if (!finish) throw new Error("Profile read did not start");
    finish({ balance: 100 });
    await pending;
    expect(qc.getQueryData(["profile"])).toEqual({ balance: 120 });
  });
});