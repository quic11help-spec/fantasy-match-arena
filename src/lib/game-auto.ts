/** Client pacing only. All outcomes and wallet writes stay in the authenticated casino RPCs. */
export type AutoMode = 'auto' | 'strategy';
export const AUTO_ROUND_GAP_MS = 500;
export const AUTO_MIN_ROUNDS = 1;
export const AUTO_MAX_ROUNDS = 100;
export function clampRounds(n: number) {
  return Math.min(AUTO_MAX_ROUNDS, Math.max(AUTO_MIN_ROUNDS, Math.round(Number.isFinite(n) ? n : AUTO_MIN_ROUNDS)));
}
export function nextStake(mode: AutoMode, base: number, losses: number, available: number): number | null {
  if (!Number.isFinite(base) || !Number.isFinite(available) || base < 1 || available < 1) return null;
  const raw = mode === 'strategy' ? base * 2 ** Math.max(0, losses) : base;
  if (raw > available) return null; // never go all-in: stop when the next stake is more than the balance
  const stake = Math.floor(Math.min(raw, 1_000_000) * 100) / 100;
  return Number.isFinite(stake) && stake >= 1 ? stake : null;
}
export function shouldStop(o: { rounds: number; index: number; won: boolean; stopOnWin: boolean; stopOnLoss: boolean }) {
  return o.index + 1 >= o.rounds || (o.won ? o.stopOnWin : o.stopOnLoss);
}
export type AutoRound = { win: number; balance?: number };
export type AutoSettings = { rounds: number; stopOnWin: boolean; stopOnLoss: boolean };
/** Never infer a wallet balance; a missing server balance stops further wagers. */
export async function runAutoSequence(o: {
  mode: AutoMode; baseStake: number; available: number; settings: AutoSettings; signal: AbortSignal;
  runRound: (stake: number, signal: AbortSignal) => Promise<AutoRound | null>;
  onRound: (count: number) => void;
  pause?: () => Promise<void>;
}) {
  let balance = o.available, losses = 0;
  const rounds = clampRounds(o.settings.rounds);
  for (let i = 0; i < rounds; i++) {
    if (o.signal.aborted) break;
    const stake = nextStake(o.mode, o.baseStake, losses, balance);
    if (stake === null) break;
    const result = await o.runRound(stake, o.signal);
    if (!result) break;
    o.onRound(i + 1);
    const won = result.win > 0;
    if (o.signal.aborted || shouldStop({ ...o.settings, rounds, index: i, won })) break;
    if (typeof result.balance !== 'number' || !Number.isFinite(result.balance)) break;
    balance = result.balance; losses = won ? 0 : losses + 1;
    await (o.pause ? o.pause() : new Promise<void>(resolve => setTimeout(resolve, AUTO_ROUND_GAP_MS)));
  }
}
