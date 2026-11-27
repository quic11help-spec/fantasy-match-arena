import { describe, expect, it } from 'vitest';
import { SSWMSW26_A, SSWMSW26_B, SSWMSW26_ROSTER, sswmsw26Entries, sswmsw26Results } from './sswmsw26-reference';

describe('SS-W–MS-W 26 Nov reference', () => {
  it('puts User413805 T1 at rank one with ₹9,63,424', () => {
    expect(sswmsw26Results().find(r => r.entryId === 'sswmsw26-rank-1')).toMatchObject({ rank: 1, points: 1083.5, payout: 963424 });
  });
  it('gives each account its own contest and only the winning team', () => {
    expect(SSWMSW26_A.id).not.toBe(SSWMSW26_B.id);
    for (const c of [SSWMSW26_A, SSWMSW26_B]) expect(sswmsw26Entries(c.viewerId).filter(e => e.userId === c.viewerId)).toHaveLength(1);
  });
  it('keeps the tied third place sharing ₹1,15,000', () => {
    expect(sswmsw26Results().filter(r => r.rank === 3).map(r => r.payout)).toEqual([115000, 115000]);
  });
  it('roster adds up to 1,083.5', () => { expect(SSWMSW26_ROSTER.reduce((s, p) => s + p[3], 0)).toBe(1083.5); });
  it('has 300 sample rows below the podium', () => { expect(sswmsw26Entries(SSWMSW26_A.viewerId)).toHaveLength(305); });
});
