import { expect, test } from 'vitest';
import { pswViewerEntries, pswViewerResults, PSW_VIEWER_REFERENCE as R, PSW_VIEWER_WINNING } from './psw-viewer-reference';
test('RCB Fans: T2 rank 1 ₹13,81,904, T1 ₹49, 200 listed users with winnings', () => {
  const e = pswViewerEntries(), r = pswViewerResults();
  const own = e.filter(x => x.userId === R.viewerId).map(x => [x.team, r.find(y => y.entryId === x.id)!.payout, r.find(y => y.entryId === x.id)!.rank]);
  expect(own).toEqual([['T2', 1381904, 1], ['T1', 49, 91264]]);
  expect(PSW_VIEWER_WINNING).toBe(1381953);
  expect(r.filter(x => (x.rank ?? Infinity) <= 200 && (x.payout ?? 0) > 0)).toHaveLength(200);
});
