import { fillTierGaps } from './fill-tier-gaps';
import { describe, expect, it } from 'vitest';
import { HBWSTW21_OWNER, HBWSTW21_OWNER_TIERS, hbwstw21Entries, hbwstw21Results, hbwstw21OwnerTeam } from './hbwstw21-owner-reference';
import { joinedContestSize, resultsFor, type Contest } from './contest-model';
import { ownerReferenceTiers } from './owner-rank-reference';

describe('HB-W ST-W 21 November owner screenshot', () => {
  it('puts owner T2 at rank one with 858.5 points and 332896', () => {
    expect(hbwstw21Results().find(r => r.entryId === 'hbwstw21-rank-1')).toEqual({ entryId: 'hbwstw21-rank-1', points: 858.5, rank: 1, payout: 332896 });
  });
  it('gives owner exactly two teams, T1 winning 49 with points and rank', () => {
    const mine = hbwstw21Entries().filter(e => e.userId === HBWSTW21_OWNER.ownerId);
    expect(mine.map(e => e.team)).toEqual(['T2', 'T1']);
    const t1 = hbwstw21Results().find(r => r.entryId === 'hbwstw21-owner-t1');
    expect(t1?.payout).toBe(49); expect(t1?.points).toBeTypeOf('number'); expect(t1?.rank).toBeTypeOf('number');
  });
  it('adds 250 reference names below', () => {
    expect(hbwstw21Entries().filter(e => e.id.includes('-reference-'))).toHaveLength(250);
  });
  it('uses screenshot tiers and 54057 spots', () => {
    expect(ownerReferenceTiers({ id: HBWSTW21_OWNER.id, private_testing: true })).toEqual(fillTierGaps(HBWSTW21_OWNER_TIERS));
    expect(joinedContestSize({ id: HBWSTW21_OWNER.id, private_testing: true } as Contest)).toBe(54057);
  });
  it('scores the eleven players at 858.5 with Trenaman C and Smith VC', () => {
    const entry = hbwstw21Entries()[0];
    if (!entry) throw new Error('missing');
    const ref = hbwstw21OwnerTeam(HBWSTW21_OWNER.id, entry, ['Hobart Hurricanes Women', 'Sydney Thunder Women']);
    if (!ref) throw new Error('missing team');
    expect(resultsFor([ref.entry], ref.scores)[0]?.points).toBe(858.5);
    expect(ref.entry.players.find(p => p.id === ref.entry.captain)?.name).toBe('R Trenaman');
    expect(ref.entry.players.find(p => p.id === ref.entry.viceCaptain)?.name).toBe('L Smith');
  });
});
