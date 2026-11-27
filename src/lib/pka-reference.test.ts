import { expect, it } from 'vitest';
import { PKA_REFERENCE, PKA_TIERS, pkaEntries, pkaResults, pkaFirstTeam } from './pka-reference';
import { tierAmount } from './prize-breakup';
import { joinedContestSize, type Contest } from './contest-model';

it('PKA reference counts 46636 teams', () => {
  expect(joinedContestSize({ id: PKA_REFERENCE.id, private_testing: true, entries: pkaEntries('owner') } as Contest)).toBe(46636);
});
it('owner is User873059 DX3QF T1, sole rank 1 winning ₹282720', () => {
  const own = pkaEntries('owner').filter(e => e.userId === 'owner');
  expect(own.map(e => [e.user, e.code, e.team])).toEqual([['User873059', 'DX3QF', 'T1']]);
  expect(pkaResults()[0]).toMatchObject({ points: 1427, rank: 1, payout: 282720 });
  expect(tierAmount(PKA_TIERS, 1)).toBe(282720);
});
it('five tied rank-2 teams share ranks 2-6 as ₹40400 each', () => {
  const sum = [2, 3, 4, 5, 6].reduce((s, r) => s + (tierAmount(PKA_TIERS, r) ?? 0), 0);
  expect(sum / 5).toBe(40400);
});
it('adds this match winning to ₹16960 for ₹299680 total', () => {
  expect(16960 + PKA_REFERENCE.winning).toBe(299680);
});
it('eleven players total 1427 with Bhurtel C and Hasan VC, all Dream Team', () => {
  const team = pkaFirstTeam(PKA_REFERENCE.id, pkaEntries('owner')[0]!, ['Karnali Yaks', 'Pokhara Avengers'])!;
  expect(team.entry.players).toHaveLength(11);
  expect(team.entry.players.find(p => p.id === team.entry.captain)?.name).toBe('K Bhurtel');
  expect(team.entry.players.find(p => p.id === team.entry.viceCaptain)?.name).toBe('M Hasan');
  expect(team.dreamIds).toHaveLength(11);
  expect(team.entry.players.reduce((s, p, i) => s + (team.scores[i]?.pts ?? 0) * (p.id === team.entry.captain ? 2 : p.id === team.entry.viceCaptain ? 1.5 : 1), 0)).toBe(1427);
});
