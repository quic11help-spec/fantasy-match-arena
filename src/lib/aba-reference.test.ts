import { expect, it } from 'vitest';
import { ABA_REFERENCE, ABA_TIERS, abaEntries, abaResults, abaFirstTeam } from './aba-reference';
import { tierAmount } from './prize-breakup';
import { joinedContestSize, type Contest } from './contest-model';

it('ABA reference counts 45167 teams', () => {
  expect(joinedContestSize({ id: ABA_REFERENCE.id, private_testing: true, entries: abaEntries('o') } as Contest)).toBe(45167);
});
it('owner is KHODIYAR MAA 9RXEV T1, rank 1 winning ₹320704', () => {
  expect(abaEntries('o').filter(e => e.userId === 'o').map(e => [e.user, e.code, e.team])).toEqual([['KHODIYAR MAA', '9RXEV', 'T1']]);
  expect(abaResults()[0]).toMatchObject({ points: 938, rank: 1, payout: 320704 });
  expect(tierAmount(ABA_TIERS, 1)).toBe(320704);
});
it('old balance removed: CWR ₹60 + this ₹320704 = ₹320764', () => {
  expect(60 + ABA_REFERENCE.winning).toBe(320764);
});
it('eleven Dream Team players total 938 with Walter C and Mayers VC', () => {
  const t = abaFirstTeam(ABA_REFERENCE.id, abaEntries('o')[0]!, ['Abu Dhabi Aces', 'Emirates Eagles'])!;
  expect(t.dreamIds).toHaveLength(11);
  expect(t.entry.players.find(p => p.id === t.entry.captain)?.name).toBe('P Walter');
  expect(t.entry.players.find(p => p.id === t.entry.viceCaptain)?.name).toBe('K Mayers');
  expect(t.entry.players.reduce((s, p, i) => s + (t.scores[i]?.pts ?? 0) * (p.id === t.entry.captain ? 2 : p.id === t.entry.viceCaptain ? 1.5 : 1), 0)).toBe(938);
});
