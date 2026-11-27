import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";

const rpc = vi.fn();
vi.mock("@tanstack/react-router", () => ({ Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span> }));
vi.mock("@/hooks/use-profile", () => ({ useProfile: () => useQuery<{ balance: number }>({ queryKey: ["profile"], staleTime: Infinity }), money: (n: number) => String(n) }));
vi.mock("@/lib/casino-wallet", () => ({ casinoRpc: (...a: unknown[]) => rpc(...a) }));
vi.mock("./CasinoHistory", () => ({ CasinoHistory: () => null }));
import { CasinoPlayer } from "./CasinoPlayer";

const wrap = (ui: React.ReactNode) => {
  const qc = new QueryClient();
  qc.setQueryData(["profile"], { balance: 100 });
  // Keep the mocked profile read at the server-returned cache value.
  qc.setQueryDefaults(["profile"], { queryFn: () => qc.getQueryData(["profile"]) });
  const view = render(<QueryClientProvider client={qc}>{ui}</QueryClientProvider>);
  return { ...view, qc };
};
describe("real-wallet casino", () => {
  afterEach(() => { cleanup(); rpc.mockReset(); });

  it("sends the bet to the server and shows the server balance", async () => {
    rpc.mockResolvedValue({ roll: 20, balance: 109, win: 19, multiplier: 1.94 });
    wrap(<CasinoPlayer mode="dice" title="Dice" />);
    fireEvent.click(screen.getByRole("button", { name: "Roll (10)" }));
    await waitFor(() => expect(screen.getByText("₹109")).toBeInTheDocument());
    expect(rpc).toHaveBeenCalledWith("casino_play", { _mode: "dice", _bet: 10, _target: 50 });
  });

  it("caps a ₹500 chip at the remaining ₹100 before sending the wager", async () => {
    rpc.mockResolvedValue({ roll: 80, balance: 0, win: 0, multiplier: 0 });
    wrap(<CasinoPlayer mode="dice" title="Dice" />);
    fireEvent.click(screen.getByRole("button", { name: "500" }));
    fireEvent.click(screen.getByRole("button", { name: "Roll (100)" }));
    await waitFor(() => expect(rpc).toHaveBeenCalledWith("casino_play", { _mode: "dice", _bet: 100, _target: 50 }));
    await waitFor(() => expect(screen.getByText("₹0")).toBeInTheDocument());
  });

  it("publishes the settled wheel balance before animation and preserves it on exit", async () => {
    rpc.mockResolvedValue({ index: 1, balance: 120, win: 30, multiplier: 3 });
    const { qc, unmount } = wrap(<CasinoPlayer mode="wheel" title="Wheel" />);
    fireEvent.click(screen.getByRole("button", { name: "Spin (10)" }));
    await waitFor(() => expect(qc.getQueryData(["profile"])).toEqual({ balance: 120 }));
    unmount();
    expect(qc.getQueryData(["profile"])).toEqual({ balance: 120 });
  });
});
