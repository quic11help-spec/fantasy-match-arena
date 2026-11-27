import { describe, expect, it } from 'vitest';
import { ASWSTW26_OWNER, ASWSTW26_ROSTER, aswstw26OwnerEntries, aswstw26OwnerResults } from './aswstw26-owner-reference';

describe('AS-W–ST-W 26 Nov owner reference', () => {
  it('puts User946734 T3 at rank one with ₹9,25,792', () => {
    expect(aswstw26OwnerResults().find(x => x.entryId === 'aswstw26-owner-rank-1')).toMatchObject({ rank: 1, points: 1394, payout: 925792 });
  });
  it('owner has only the one winning team', () => {
    expect(aswstw26OwnerEntries().filter(e => e.userId === ASWSTW26_OWNER.ownerId)).toHaveLength(3);
  });
  it('roster adds up to 1,394', () => { expect(ASWSTW26_ROSTER.reduce((s, p) => s + p[3], 0)).toBe(1394); });
  it('has 300 sample rows below the podium', () => { expect(aswstw26OwnerEntries()).toHaveLength(307); });
});
