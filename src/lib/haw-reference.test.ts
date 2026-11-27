import { expect, it } from 'vitest';
import { HAW_REFERENCE, HAW_TIERS, hawEntries, hawResults, hawFirstTeam } from './haw-reference';
import { tierAmount } from './prize-breakup';
import { joinedContestSize, type Contest } from './contest-model';

it('AS-W HB-W reference counts 164235 teams', () => {
  expect(joinedContestSize({ id: HAW_REFERENCE.id, private_testing: true, entries: hawEntries('o') } as Contest)).toBe(164235);
});
it('owner T4 rank 1 wins ₹11,12,000', () => {
  expect(hawEntries('o')[0]).toMatchObject({ team: 'T4', userId: 'o' });
  expect(hawResults()[0]).toMatchObject({ rank: 1, points: 942.5, payout: 1112000 });
  expect(tierAmount(HAW_TIERS, 1)).toBe(1112000);
});
it('eleven players total 942.5 with N Carey C and M Strano VC', () => {
  const t = hawFirstTeam(HAW_REFERENCE.id, hawEntries('o')[0]!, ['Adelaide Strikers Women', 'Hobart Hurricanes Women'])!;
  expect(t.entry.players).toHaveLength(11);
  expect(t.entry.players.find(p => p.id === t.entry.captain)?.name).toBe('N Carey');
  expect(t.entry.players.find(p => p.id === t.entry.viceCaptain)?.name).toBe('M Strano');
  expect(t.entry.players.reduce((s, p, i) => s + (t.scores[i]?.pts ?? 0) * (p.id === t.entry.captain ? 2 : p.id === t.entry.viceCaptain ? 1.5 : 1), 0)).toBe(942.5);
});
it('owner extra teams: T1 ₹60, T2/T3 ₹49', () => {
  const res = hawResults();
  const own = hawEntries('o').map((e, i) => [e.team, e.userId, res[i]!.payout] as const).filter(r => r[1] === 'o').map(r => [r[0], r[2]]);
  expect(own).toEqual([['T4', 1112000], ['T1', 60], ['T2', 49], ['T3', 49]]);
});
