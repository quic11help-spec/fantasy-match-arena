import { describe, expect, it } from 'vitest';
import { isWinningReferenceEntry, winningBoardLimit, winningReferenceField } from './winning-reference-field';
import { referenceDisplayResults, type Contest } from './contest-model';

const options = { prefix: 'fixture', startRank: 6, topPoints: 900, tiers: [
  { from: 6, to: 10, amount: 10000 }, { from: 11, to: 20, amount: 5000 },
  { from: 21, to: 30, amount: 1000 }, { from: 31, to: 50, amount: 500 },
  { from: 51, to: 100, amount: 100 }, { from: 101, to: 305, amount: 49 },
] };
describe('permanent lower winning reference field', () => {
  it('never estimates points or changes ranks for a future reference fixture', () => {
    const field = winningReferenceField(options);
    const contest: Contest = { id: 'future-fixture', match_key: 'future', provider_id: null,
      match: { id: 'future', a: { code: 'A', name: 'A', flag: '' }, b: { code: 'B', name: 'B', flag: '' }, day: '20 Nov', time: 'Completed', format: 'T20', league: 'Reference' },
      title: 'Mega', prize: '₹100000', entry_fee: 49, total_spots: 1000, entries: field.entries,
      private_testing: true, finalized_at: '2026-11-20T12:00:00Z',
      final_snapshot: { points: [], results: field.results.map(row => ({ ...row, payout: 0 })), referenceResults: field.results, dreamPlayerIds: [], capturedAt: '2026-11-20T12:00:00Z' } };
    const before = JSON.stringify(contest);
    expect(referenceDisplayResults(contest, contest.final_snapshot?.results ?? [])).toEqual(field.results);
    expect(JSON.stringify(contest)).toBe(before);
  });
  it('keeps all 300 reference names visible for any new fixture, not just AS-W MR-W', () => {
    const field = winningReferenceField({ ...options, count: 300 });
    expect(winningBoardLimit(field.entries, true, 309)).toBe(309);
    expect(winningBoardLimit([], true, 309)).toBe(200);
    expect(winningBoardLimit([], false, 309)).toBe(309);
  });
  it('identifies generated names across fixtures without labeling account-owned entries', () => {
    expect(isWinningReferenceEntry({ id: 'new-fixture-reference-6' })).toBe(true);
    expect(isWinningReferenceEntry({ id: 'new-fixture-reference-6', userId: 'real-account' })).toBe(false);
    expect(isWinningReferenceEntry({ id: 'new-fixture-rank-1' })).toBe(false);
  });
  it('automatically adds 250 lower-ranked names', () => {
    const field = winningReferenceField(options);
    expect(field.entries).toHaveLength(250);
    expect(field.results.at(-1)?.rank).toBe(255);
    expect(new Set(field.entries.map(e => e.id)).size).toBe(250);
    expect(field).toEqual(winningReferenceField(options));
  });
  it('allows 200–300 names and rejects counts outside the requested range', () => {
    for (const count of [200, 300]) expect(winningReferenceField({ ...options, count }).entries).toHaveLength(count);
    for (const count of [199, 301]) expect(() => winningReferenceField({ ...options, count })).toThrow();
  });
  it('uses the chosen distribution for each rank rather than random prizes', () => {
    const field = winningReferenceField(options);
    expect([6, 11, 21, 31, 51, 101].map(rank => field.results.find(r => r.rank === rank)?.payout)).toEqual([10000, 5000, 1000, 500, 100, 49]);
  });
  it('creates no accounts or rosters and always gives descending display points', () => {
    const field = winningReferenceField(options);
    expect(field.entries.every(e => e.userId === undefined && e.players.length === 0)).toBe(true);
    expect(field.results[0]?.points).toBe(900);
    expect(field.results[1]?.points).toBe(899.5);
    expect(field.results.every(r => typeof r.points === 'number' && typeof r.rank === 'number')).toBe(true);
  });
});