import { expect, it } from 'vitest';
import { UTY_REFERENCE, UTY_TIERS, utyEntries, utyResults, utyFirstTeam } from './uty-reference';
import { tierAmount } from './prize-breakup';
import { joinedContestSize, type Contest } from './contest-model';

it('UTT YLS reference counts 65777 teams', () => {
  expect(joinedContestSize({ id: UTY_REFERENCE.id, private_testing: true, entries: utyEntries('o') } as Contest)).toBe(65777);
});
it('owner T3 rank 1 wins ₹4,54,704; T1/T2 win ₹49 each', () => {
  const res = utyResults();
  const own = utyEntries('o').map((e, i) => [e.team, e.userId, res[i]!.payout, res[i]!.rank] as const).filter(r => r[1] === 'o').map(r => [r[0], r[2], r[3]]);
  expect(own).toEqual([['T3', 454704, 1], ['T1', 49, 12460], ['T2', 49, 27315]]);
  expect(tierAmount(UTY_TIERS, 1)).toBe(454704);
});
it('eleven players total 807.5 with F Zaman C and K Janat VC', () => {
  const t = utyFirstTeam(UTY_REFERENCE.id, utyEntries('o')[0]!, ['United Tigers', 'Yas Lions'])!;
  expect(t.entry.players).toHaveLength(11);
  expect(t.entry.players.find(p => p.id === t.entry.captain)?.name).toBe('F Zaman');
  expect(t.entry.players.find(p => p.id === t.entry.viceCaptain)?.name).toBe('K Janat');
  expect(t.entry.players.reduce((s, p, i) => s + (t.scores[i]?.pts ?? 0) * (p.id === t.entry.captain ? 2 : p.id === t.entry.viceCaptain ? 1.5 : 1), 0)).toBe(807.5);
});
