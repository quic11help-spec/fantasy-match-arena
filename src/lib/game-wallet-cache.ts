import type { QueryClient } from "@tanstack/react-query";

/** Publish only a server-returned balance; animations must never hold wallet updates. */
export function syncGameWallet(qc: QueryClient, result: unknown, game: string) {
  void qc.cancelQueries({ queryKey: ["profile"] });
  if (result && typeof result === "object" && "balance" in result &&
      typeof result.balance === "number" && Number.isFinite(result.balance)) {
    const balance = result.balance;
    qc.setQueryData(["profile"], (old: Record<string, unknown> | null | undefined) =>
      old ? { ...old, balance } : old);
  }
  void qc.invalidateQueries({ queryKey: ["profile"] });
  void qc.invalidateQueries({ queryKey: ["casino-history", game] });
}