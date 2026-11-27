import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { casinoRpc } from "@/lib/casino-wallet";
import { useProfile } from "@/hooks/use-profile";
import { syncGameWallet } from "@/lib/game-wallet-cache";
import { playSound, prepareGameAudio } from "@/lib/game-sound";

/** Shared real-wallet round runner for original casino screens: balance check, server RPC, wallet + history refresh. */
export function useWalletRound(game: string) {
  const qc = useQueryClient();
  const { data: profile } = useProfile();
  const balance = Number((profile as { balance?: number } | undefined)?.balance ?? 0);
  const [msg, setMsg] = useState("");
  const busy = useRef(false);
  const [pending, setPending] = useState(false);
  const run = async <T,>(fn: string, amount: number, args: Record<string, unknown>): Promise<T | null> => {
    if (busy.current) return null;
    const amt = Math.round(amount * 100) / 100;
    if (amt < 1) { setMsg("Minimum bet ₹1"); return null; }
    if (amt > balance) { setMsg("Wallet mein balance kam hai — deposit karein"); return null; }
    busy.current = true; setPending(true); setMsg(""); prepareGameAudio(game); playSound("bet", game);
    try {
      const result = await casinoRpc<T>(fn, { _bet: amt, ...args });
      syncGameWallet(qc, result, game);
      return result;
    }
    catch (e) { setMsg(e instanceof Error ? e.message : "Kuch galat hua"); return null; }
    finally { busy.current = false; setPending(false); }
  };
  const settled = (win: number, silent = false, result?: unknown) => { syncGameWallet(qc, result, game); if (!silent) playSound(win > 0 ? "win" : "lose", game); setMsg(""); };
  return { pending, balance, balanceReady: Boolean(profile), msg, setMsg, run, settled };
}
