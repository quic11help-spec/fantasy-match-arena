import { describe, expect, it } from 'vitest';
import { payoutMoney, payoutTotal, payoutResponse } from './payout-records';
describe('public payout records stay source-derived', () => {
  it('preserves original truncated historical total ₹17,43,39,21,301', () => {
    expect(payoutTotal('17433921301.66')).toBe('₹17,43,39,21,301');
  });
  it('rounds the original 1328841.82 payout to ₹13,28,842', () => {
    expect(payoutMoney('1328841.82')).toBe('₹13,28,842');
  });
  it('rejects a feed that does not contain original roster and pagination data', () => {
    expect(payoutResponse.safeParse({ code: 0, data: { totalBonus: '17433921301.66', matchBonusList: [{}] } }).success).toBe(false);
  });
});