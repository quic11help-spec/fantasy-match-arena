import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_AUTO, MARTINGALE, nextAutoStake, runAutoSequence, hitStopLimit } from './game-auto';
const seq = async (settings: typeof DEFAULT_AUTO, available: number, results: { win: number; balance: number }[]) => {
  const stakes: number[] = [];
  await runAutoSequence({ baseStake: 10, available, settings, signal: new AbortController().signal,
    runRound: async stake => { stakes.push(stake); return results.shift() ?? null; }, onRound: vi.fn(), pause: async () => {} });
  return stakes;
};
describe('original auto bet rules', () => {
  it('martingale doubles on loss and resets on win', async () => {
    expect(await seq({ ...MARTINGALE, bets: 3 }, 100, [{ win: 0, balance: 90 }, { win: 40, balance: 110 }, { win: 0, balance: 100 }])).toEqual([10, 20, 10]);
  });
  it('stops instead of betting the whole balance when the next bet is bigger', async () => {
    expect(await seq({ ...MARTINGALE, bets: 10 }, 25, [{ win: 0, balance: 15 }, { win: 0, balance: 0.5 }])).toEqual([10]);
    expect(nextAutoStake({ base: 10, prev: 20, won: false, settings: MARTINGALE, available: 25 })).toBeNull();
  });
  it('increase by % on win / loss', () => {
    const s = { ...DEFAULT_AUTO, onWinPct: 50, onLossPct: 25 };
    expect(nextAutoStake({ base: 10, prev: 10, won: true, settings: s, available: 100 })).toBe(15);
    expect(nextAutoStake({ base: 10, prev: 20, won: false, settings: s, available: 100 })).toBe(25);
  });
  it('max bet caps the stake', () => {
    expect(nextAutoStake({ base: 10, prev: 40, won: false, settings: { ...MARTINGALE, maxBet: 50 }, available: 1000 })).toBe(50);
  });
  it('stop on profit and stop on loss', () => {
    expect(hitStopLimit(20, { ...DEFAULT_AUTO, stopProfit: 20 })).toBe(true);
    expect(hitStopLimit(-30, { ...DEFAULT_AUTO, stopLoss: 30 })).toBe(true);
    expect(hitStopLimit(-29, { ...DEFAULT_AUTO, stopLoss: 30 })).toBe(false);
  });
  it('number of bets is respected and invalid stakes never start', async () => {
    expect(await seq({ ...DEFAULT_AUTO, bets: 2 }, 100, [{ win: 0, balance: 90 }, { win: 0, balance: 80 }, { win: 0, balance: 70 }])).toEqual([10, 10]);
    expect(nextAutoStake({ base: 0.5, prev: null, won: null, settings: DEFAULT_AUTO, available: 100 })).toBeNull();
  });
  it('stops when the server does not return a balance', async () => {
    const stakes: number[] = [];
    await runAutoSequence({ baseStake: 10, available: 100, settings: DEFAULT_AUTO, signal: new AbortController().signal,
      runRound: async st => { stakes.push(st); return { win: 0 }; }, onRound: vi.fn(), pause: async () => {} });
    expect(stakes).toEqual([10]);
  });
});
