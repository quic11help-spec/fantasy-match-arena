import { expect, it } from 'vitest';
import { CWR_REFERENCE, CWR_TIERS, cwrEntries, cwrResults, cwrFirstTeam } from './cwr-reference';
import { tierAmount } from './prize-breakup';
import { joinedContestSize, type Contest } from './contest-model';

it('CWR reference counts 36915 teams', () => {
  expect(joinedContestSize({ id: CWR_REFERENCE.id, private_testing: true, entries: cwrEntries('o') } as Contest)).toBe(36915);
});
it('owner is User767497 BYRIV T1, rank 1 winning ₹216448', () => {
  expect(cwrEntries('o').filter(e => e.userId === 'o').map(e => [e.user, e.code, e.team])).toEqual([['User767497', 'BYRIV', 'T1']]);
  expect(cwrResults()[0]).toMatchObject({ points: 1203, rank: 1, payout: 216448 });
  expect(tierAmount(CWR_TIERS, 1)).toBe(216448);
});
it('old balance removed: PKA ₹49 + this ₹216448 = ₹216497', () => {
  expect(49 + CWR_REFERENCE.winning).toBe(216497);
});
it('eleven Dream Team players total 1203 with Arachchige C and Dhakal VC', () => {
  const t = cwrFirstTeam(CWR_REFERENCE.id, cwrEntries('o')[0]!, ['Chitwan Rhinos', 'Kathmandu Gorkhas'])!;
  expect(t.dreamIds).toHaveLength(11);
  expect(t.entry.players.find(p => p.id === t.entry.captain)?.name).toBe('S Arachchige');
  expect(t.entry.players.find(p => p.id === t.entry.viceCaptain)?.name).toBe('R Dhakal');
  expect(t.entry.players.reduce((s, p, i) => s + (t.scores[i]?.pts ?? 0) * (p.id === t.entry.captain ? 2 : p.id === t.entry.viceCaptain ? 1.5 : 1), 0)).toBe(1203);
});
