/** Client pacing only. All outcomes and wallet writes stay in the authenticated casino RPCs. */
export type AutoMode = 'auto' | 'strategy';
export const AUTO_ROUND_GAP_MS = 500;
/** Original "Number of Bets": 0 means keep going until a stop rule, the balance or Stop ends it. */
export const AUTO_UNLIMITED = 0;
export const AUTO_MAX_BETS = 100000;
export function clampBets(n: number) {
  const v = Math.round(Number.isFinite(n) ? n : 0);
  return Math.min(AUTO_MAX_BETS, Math.max(0, v));
}
export type AutoSettings = {
  bets: number;            // 0 = infinite
  onWinPct: number | null; // null = Reset to base stake, else increase by %
  onLossPct: number | null;
  stopProfit: number;      // 0 = off
  stopLoss: number;        // 0 = off
  maxBet: number;          // 0 = off
};
export const DEFAULT_AUTO: AutoSettings = { bets: 0, onWinPct: null, onLossPct: null, stopProfit: 0, stopLoss: 0, maxBet: 0 };
/** Martingale (original default strategy): reset on win, double on loss. */
export const MARTINGALE: AutoSettings = { ...DEFAULT_AUTO, onWinPct: null, onLossPct: 100 };
const paise = (n: number) => Math.floor(n * 100 + 1e-6) / 100;
/**
 * Next stake from the previous one. Never goes all-in: if the stake is more than the
 * balance, auto stops instead of betting whatever is left.
 */
export function nextAutoStake(o: { base: number; prev: number | null; won: boolean | null; settings: AutoSettings; available: number }): number | null {
  const { base, prev, won, settings, available } = o;
  if (!Number.isFinite(base) || base < 1 || !Number.isFinite(available)) return null;
  let stake = base;
  if (prev !== null && won !== null) {
    const pct = won ? settings.onWinPct : settings.onLossPct;
    stake = pct === null ? base : prev * (1 + pct / 100);
  }
  if (settings.maxBet > 0) stake = Math.min(stake, settings.maxBet);
  stake = paise(Math.min(stake, 1_000_000));
  if (!(stake >= 1) || stake > available) return null;
  return stake;
}
export function hitStopLimit(profit: number, s: AutoSettings) {
  return (s.stopProfit > 0 && profit >= s.stopProfit) || (s.stopLoss > 0 && -profit >= s.stopLoss);
}
export type AutoRound = { win: number; balance?: number };
/** Never infer a wallet balance; a missing server balance stops further wagers. */
export async function runAutoSequence(o: {
  baseStake: number; available: number; settings: AutoSettings; signal: AbortSignal;
  runRound: (stake: number, signal: AbortSignal) => Promise<AutoRound | null>;
  onRound: (count: number) => void;
  pause?: () => Promise<void>;
}) {
  const s = { ...o.settings, bets: clampBets(o.settings.bets) };
  let balance = o.available, prev: number | null = null, won: boolean | null = null, profit = 0;
  for (let i = 0; s.bets === AUTO_UNLIMITED ? i < AUTO_MAX_BETS : i < s.bets; i++) {
    if (o.signal.aborted) break;
    const stake = nextAutoStake({ base: o.baseStake, prev, won, settings: s, available: balance });
    if (stake === null) break;
    const result = await o.runRound(stake, o.signal);
    if (!result) break;
    o.onRound(i + 1);
    won = result.win > 0; prev = stake; profit += result.win - stake;
    if (o.signal.aborted || hitStopLimit(profit, s)) break;
    if (typeof result.balance !== 'number' || !Number.isFinite(result.balance)) break;
    balance = result.balance;
    await (o.pause ? o.pause() : new Promise<void>(resolve => setTimeout(resolve, AUTO_ROUND_GAP_MS)));
  }
}
