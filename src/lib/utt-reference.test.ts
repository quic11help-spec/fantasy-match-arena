import { expect, it } from 'vitest';
import { UTT_REFERENCE, UTT_TIERS, uttEntries, uttResults, uttFirstTeam } from './utt-reference';
import { tierAmount } from './prize-breakup';
import { joinedContestSize, type Contest } from './contest-model';

it('UTT reference counts 46500 teams', () => {
  expect(joinedContestSize({ id: UTT_REFERENCE.id, private_testing: true, entries: uttEntries('o') } as Contest)).toBe(46500);
});
it('owner T5 rank 1 ₹310520; T1/T2/T3 ₹49 each', () => {
  const res = uttResults();
  const own = uttEntries('o').map((e, i) => [e, res[i]!] as const).filter(([e]) => e.userId === 'o');
  expect(own.map(([e, r]) => [e.team, r.rank, r.payout])).toEqual([['T5', 1, 310520], ['T1', 4215, 49], ['T2', 6880, 49], ['T3', 9410, 49]]);
  expect(tierAmount(UTT_TIERS, 1)).toBe(310520);
});
it('wallet: CWR ₹60 + ABA ₹49 + UTT ₹310520 + 3×₹49 = ₹310776', () => {
  expect(60 + 49 + UTT_REFERENCE.winning + UTT_REFERENCE.ownerExtra).toBe(310776);
});
it('eleven DT players total 811.5 with Afridi C and N Shah VC', () => {
  const t = uttFirstTeam(UTT_REFERENCE.id, uttEntries('o')[0]!, ['United Tigers', 'Royal Desert Champions'])!;
  expect(t.entry.players.find(p => p.id === t.entry.captain)?.name).toBe('A Afridi');
  expect(t.entry.players.find(p => p.id === t.entry.viceCaptain)?.name).toBe('N Shah');
  expect(t.entry.players.reduce((s, p, i) => s + (t.scores[i]?.pts ?? 0) * (p.id === t.entry.captain ? 2 : p.id === t.entry.viceCaptain ? 1.5 : 1), 0)).toBe(811.5);
});
