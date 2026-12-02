import { describe, expect, it } from 'vitest';
import { MRWBHW01_OWNER, MRWBHW01_ROSTER, mrwbhw01OwnerEntries, mrwbhw01OwnerResults } from './mrwbhw01-owner-reference';

describe('MR-W–BH-W 1 Dec owner reference', () => {
  it('puts 190632 T1 at rank one with ₹7,14,720', () => {
    expect(mrwbhw01OwnerResults().find(x => x.entryId === 'mrwbhw01-owner-rank-1')).toMatchObject({ rank: 1, points: 1191.5, payout: 714720 });
  });
  it('owner has only the one winning team', () => {
    expect(mrwbhw01OwnerEntries().filter(e => e.userId === MRWBHW01_OWNER.ownerId)).toHaveLength(1);
  });
  it('roster adds up to 1,191.5', () => { expect(MRWBHW01_ROSTER.reduce((s, p) => s + p[3], 0)).toBe(1191.5); });
  it('keeps the supplied ranks 2–5', () => {
    expect(mrwbhw01OwnerResults().slice(1, 5).map(r => [r.points, r.payout])).toEqual([[1181.5, 130000], [1168.5, 75000], [1166, 40000], [1165.5, 20000]]);
  });
  it('has 300 sample rows below the podium', () => { expect(mrwbhw01OwnerEntries()).toHaveLength(305); });
});

import { completedReferenceTeam } from './completed-reference-team';
import { ownerContestVisible, ownerHomeMatches, ownerReferenceTiers } from './owner-rank-reference';
import { joinedContestSize, type Contest } from './contest-model';
import { myContestCards } from './my-contests';
import { playerPortrait } from './player-portraits';

describe('MR-W–BH-W 1 Dec owner screens', () => {
  const match = { a: { code: 'MR-W', name: 'Melbourne Renegades Women' }, b: { code: 'BH-W', name: 'Brisbane Heat Women' }, day: '1 Dec', start: 1796112600000, time: 'Completed', stage: 'Completed', status: 'MR-W tied with BH-W (Brisbane Heat Women won the Super Over by 6 runs)', score: { a: '133-10 (19.4)', b: '133-7 (20.0)' }, matchKey: 'owner-mrwbhw01-reference', id: 'owner-mrwbhw01-completed', privateScreenshotTest: true, referenceCard: true };
  const results = mrwbhw01OwnerResults();
  const contest = { id: MRWBHW01_OWNER.id, match_key: 'owner-mrwbhw01-reference', provider_id: null, private_testing: true, prize: MRWBHW01_OWNER.prize, entry_fee: 49, total_spots: MRWBHW01_OWNER.spots, entries: mrwbhw01OwnerEntries(), finalized_at: '2026-12-01T11:26:25Z', payout_config: null, final_snapshot: { points: [], dreamPlayerIds: [], results: results.map(r => ({ ...r, payout: 0 })), referenceResults: results }, match } as unknown as Contest;

  it('is the only BH-W/MR-W 1 Dec contest the owner sees', () => {
    expect(ownerContestVisible(contest, MRWBHW01_OWNER.ownerId)).toBe(true);
    expect(ownerContestVisible({ id: 'd2a25f6f-5103-41a1-9d9d-a72f3cce3edf', match }, MRWBHW01_OWNER.ownerId)).toBe(false);
  });
  it('appears as a completed My Matches card', () => {
    const cards = ownerHomeMatches(myContestCards([contest], MRWBHW01_OWNER.ownerId), MRWBHW01_OWNER.ownerId);
    expect(cards.some(c => c.time === 'Completed' && c.day === '1 Dec')).toBe(true);
  });
  it('shows the screenshot prize ladder and spot count', () => {
    expect(ownerReferenceTiers(contest)?.[0]).toMatchObject({ from: 1, amount: 714720 });
    expect(joinedContestSize(contest)).toBe(106831);
  });
  it('team screen shows the 11 screenshot players with C Kato Stafford and VC L Hamilton', () => {
    const owner = contest.entries[0]!;
    const ref = completedReferenceTeam(contest, owner)!;
    expect(ref.entry.players).toHaveLength(11);
    expect(ref.entry.players.find(p => p.id === ref.entry.captain)?.name).toBe('Kato Stafford');
    expect(ref.entry.players.find(p => p.id === ref.entry.viceCaptain)?.name).toBe('L Hamilton');
    expect(ref.dreamIds).toHaveLength(11);
  });
  it('reuses original faces and keeps silhouettes where the source has none', () => {
    for (const name of ['G Wareham', 'H Matthews', 'C Knott', 'D Dottin', 'G Harris', 'C Tryon', 'L Hamilton', 'S Molineux']) expect(playerPortrait(name, 'mrwbhw01-p0')).toBeTruthy();
    for (const name of ['G Redmayne', 'C Webb', 'Kato Stafford']) expect(playerPortrait(name, 'mrwbhw01-p0')).toBeFalsy();
  });
});
