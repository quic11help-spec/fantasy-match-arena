import { describe, it, expect } from 'vitest';
import { ownerRefundTeams } from './owner-refund-teams';
describe('ownerRefundTeams', () => {
  it('reads every non-winning team, each ₹49', () => {
    const t = ownerRefundTeams('engaus27', 7, 7);
    expect(t.map(x => x.team).sort()).toEqual(['T1','T2','T3','T4','T5','T6']);
    expect(t.every(x => x.payout === 49)).toBe(true);
  });
  it('mixes the order instead of 1,2,3…', () => {
    expect(ownerRefundTeams('engaus27', 7, 7).map(x => x.team)).not.toEqual(['T1','T2','T3','T4','T5','T6']);
  });
});
