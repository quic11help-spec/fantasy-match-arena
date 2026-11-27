import { expect, it } from 'vitest';
import { HAW_VIEWER_REFERENCE as R, hawViewerEntries, hawViewerResults, hawViewerFirstTeam } from './haw-viewer-reference';

it('viewer has one team T1 at rank 1 winning ₹11,12,000', () => {
  const own = hawViewerEntries().filter(e => e.userId === R.viewerId);
  expect(own.map(e => e.team)).toEqual(['T1']);
  expect(hawViewerResults()[0]).toMatchObject({ rank: 1, points: 942.5, payout: 1112000 });
});
it('board lists about 200 ranks, every row with a winning, points never rising', () => {
  const res = hawViewerResults();
  expect(res.length).toBeGreaterThanOrEqual(199);
  expect(Math.max(...res.map(r => r.rank ?? 0))).toBe(200);
  expect(res.every(r => (r.payout ?? 0) > 0)).toBe(true);
  for (let i = 1; i < res.length; i++) expect(res[i]!.points!).toBeLessThanOrEqual(res[i - 1]!.points!);
});
it('team is the same 11 players', () => {
  const t = hawViewerFirstTeam(R.id, hawViewerEntries()[0]!, ['A', 'B'])!;
  expect(t.entry.players).toHaveLength(11);
});
