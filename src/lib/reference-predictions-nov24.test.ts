import { describe,it,expect } from 'vitest';
import source from '@/data/reference-predictions.json';
describe('24 Nov original prediction capture',()=>{
 it('keeps all five captured pairs of odds and their actual lock time',()=>{
  const rows=source.filter(r=>r.question.startsWith('AUS vs ENG 2nd T20I:'));
  expect(rows).toHaveLength(5);
  expect(rows.map(r=>[r.yes_pct,r.yes_odds,r.no_odds])).toEqual([[98.1,1.01,52.63],[3.4,28.57,1.02],[96.4,1,27.02],[96.5,1.01,27.77],[96.1,1.01,25]]);
  expect(rows.every(r=>r.lock_at===1795526100)).toBe(true);
 });
});