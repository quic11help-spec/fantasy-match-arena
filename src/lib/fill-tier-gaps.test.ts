import { it, expect } from 'vitest';
import { fillTierGaps } from './fill-tier-gaps';
it('fills ranks 7–15 between ₹30,000 and ₹1,000, stepping down', () => {
  const t = fillTierGaps([{from:6,to:6,amount:30000},{from:16,to:21,amount:1000}]);
  const mid = t.filter(x => x.from >= 7 && x.to <= 15);
  expect(mid).toHaveLength(9);
  for (let i = 1; i < mid.length; i++) expect(mid[i]!.amount).toBeLessThanOrEqual(mid[i-1]!.amount);
  expect(mid[0]!.amount).toBeLessThan(30000); expect(mid[8]!.amount).toBeGreaterThan(1000);
});
it('splits a wide gap into at most 8 contiguous bands covering every rank', () => {
  const t = fillTierGaps([{from:10,to:10,amount:5000},{from:2000,to:3000,amount:60}]);
  const mid = t.filter(x => x.from > 10 && x.to < 2000);
  expect(mid.length).toBeLessThanOrEqual(8);
  expect(mid[0]!.from).toBe(11); expect(mid[mid.length-1]!.to).toBe(1999);
  for (let i = 1; i < mid.length; i++) { expect(mid[i]!.from).toBe(mid[i-1]!.to + 1); expect(mid[i]!.amount).toBeLessThanOrEqual(mid[i-1]!.amount); }
});
it('leaves contiguous bands untouched', () => {
  expect(fillTierGaps([{from:1,to:1,amount:100},{from:2,to:5,amount:50}])).toHaveLength(2);
});
