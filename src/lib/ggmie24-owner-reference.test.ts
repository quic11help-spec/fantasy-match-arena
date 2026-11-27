import { describe, expect, it } from 'vitest';
import { GGMIE24_OWNER, GGMIE24_RESET_BALANCE, GGMIE24_ROSTER, ggmie24OwnerEntries, ggmie24OwnerResults } from './ggmie24-owner-reference';

describe('GG–MIE 24 Nov owner reference', () => {
  it('puts Imran khan T4 at rank one with ₹5,91,072', () => {
    const r = ggmie24OwnerResults().find(x => x.entryId === 'ggmie24-owner-rank-1');
    expect(r).toMatchObject({ rank: 1, points: 936.5, payout: 591072 });
  });
  it('gives the owner three ₹49 teams besides the winner', () => {
    const own = ggmie24OwnerEntries().filter(e => e.userId === GGMIE24_OWNER.ownerId);
    expect(own).toHaveLength(4);
    const refunds = ggmie24OwnerResults().filter(r => r.entryId.includes('refund'));
    expect(refunds.map(r => r.payout)).toEqual([49, 49, 49]);
  });
  it('resets the balance to winning plus 3×₹49 with no old-match residual', () => {
    expect(GGMIE24_RESET_BALANCE).toBe(591219);
  });
  it('roster adds up to 936.5', () => {
    expect(GGMIE24_ROSTER.reduce((s, p) => s + p[3], 0)).toBe(936.5);
  });
});
