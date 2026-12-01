import { describe, it, expect, vi } from 'vitest';
import { clampRounds, nextStake, runAutoSequence } from './game-auto';
const settings = { rounds: 3, stopOnWin: false, stopOnLoss: false };
describe('archive auto betting rules', () => {
  it('keeps the imported round range at 1–100', () => { expect(clampRounds(0)).toBe(1); expect(clampRounds(101)).toBe(100); });
  it('doubles strategy losses and stops instead of going all-in when balance is short', () => { expect(nextStake('strategy', 10, 2, 100)).toBe(40); expect(nextStake('strategy', 10, 2, 25)).toBeNull(); });
  it('does not invent funding for invalid or sub-minimum stakes', () => { expect(nextStake('auto', NaN, 0, 100)).toBeNull(); expect(nextStake('auto', .5, 0, 100)).toBeNull(); expect(nextStake('auto', 1, 0, .99)).toBeNull(); });
  it('resets strategy after a win and reads the returned balance', async () => {
    const stakes: number[] = []; const results = [{ win: 0, balance: 90 }, { win: 40, balance: 110 }, { win: 0, balance: 100 }];
    await runAutoSequence({ mode: 'strategy', baseStake: 10, available: 100, settings, signal: new AbortController().signal,
      runRound: async stake => { stakes.push(stake); return results.shift() ?? null; }, onRound: vi.fn(), pause: async () => {} });
    expect(stakes).toEqual([10,20,10]);
  });
  it('stops when the server does not return a balance', async () => {
    const runRound = vi.fn(async () => ({ win: 10 }));
    await runAutoSequence({ mode: 'auto', baseStake: 1, available: 100, settings, signal: new AbortController().signal, runRound, onRound: vi.fn(), pause: async () => {} });
    expect(runRound).toHaveBeenCalledTimes(1);
  });
  it('stop prevents any next debit while allowing the current round to settle', async () => {
    const controller = new AbortController(); const runRound = vi.fn(async () => { controller.abort(); return { win: 2, balance: 100 }; });
    await runAutoSequence({ mode: 'auto', baseStake: 1, available: 100, settings, signal: controller.signal, runRound, onRound: vi.fn(), pause: async () => {} });
    expect(runRound).toHaveBeenCalledTimes(1);
  });
  it('honors stop on loss', async () => {
    const runRound = vi.fn(async () => ({ win: 0, balance: 99 }));
    await runAutoSequence({ mode: 'auto', baseStake: 1, available: 100, settings: { ...settings, stopOnLoss: true }, signal: new AbortController().signal, runRound, onRound: vi.fn(), pause: async () => {} });
    expect(runRound).toHaveBeenCalledTimes(1);
  });
  it('never retries a failed or uncertain round automatically', async () => {
    const runRound = vi.fn(async () => { throw new Error('Network lost'); });
    await expect(runAutoSequence({ mode: 'auto', baseStake: 1, available: 100, settings, signal: new AbortController().signal, runRound, onRound: vi.fn(), pause: async () => {} })).rejects.toThrow('Network lost');
    expect(runRound).toHaveBeenCalledTimes(1);
  });
});
