import { describe, expect, it } from 'vitest';
import { UABRDC17_OWNER, UABRDC17_OWNER_TIERS } from './uabrdc17-owner-reference';
describe('UAB–RDC 17 Nov owner reference', () => {
  it('first prize is ₹4,32,480', () => { expect(UABRDC17_OWNER_TIERS[0]).toMatchObject({ from: 1, to: 1, amount: 432480 }); });
  it('owner total is T2 ₹4,32,480 + T1 ₹49', () => { expect(UABRDC17_OWNER.winning + UABRDC17_OWNER.t1Winning).toBe(UABRDC17_OWNER.total); expect(UABRDC17_OWNER.total).toBe(432529); });
});
