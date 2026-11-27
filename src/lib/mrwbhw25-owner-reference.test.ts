import { describe, expect, it } from 'vitest';
import { MRWBHW25_OWNER, MRWBHW25_RESET_BALANCE, MRWBHW25_ROSTER, mrwbhw25OwnerEntries, mrwbhw25OwnerResults } from './mrwbhw25-owner-reference';

describe('MR-W–BH-W 25 Nov owner reference', () => {
  it('puts User942634BP T1 at rank one with ₹13,01,232', () => {
    expect(mrwbhw25OwnerResults().find(x => x.entryId === 'mrwbhw25-owner-rank-1')).toMatchObject({ rank: 1, points: 1155.5, payout: 1301232 });
  });
  it('owner has only the one winning team', () => {
    expect(mrwbhw25OwnerEntries().filter(e => e.userId === MRWBHW25_OWNER.ownerId)).toHaveLength(1);
  });
  it('balance equals the winning', () => { expect(MRWBHW25_RESET_BALANCE).toBe(1301232); });
  it('roster adds up to 1,155.5', () => { expect(MRWBHW25_ROSTER.reduce((s, p) => s + p[3], 0)).toBe(1155.5); });
  it('has 300 sample rows below the podium', () => { expect(mrwbhw25OwnerEntries()).toHaveLength(305); });
});
