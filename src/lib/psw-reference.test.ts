import { expect, it } from 'vitest';
import { PSW_REFERENCE, PSW_TIERS, PSW_OWNER_WINNING, pswEntries, pswResults, pswFirstTeam } from './psw-reference';
import { tierAmount } from './prize-breakup';
import { joinedContestSize, type Contest } from './contest-model';

it('PS-W ST-W reference counts 210197 teams', () => {
  expect(joinedContestSize({ id: PSW_REFERENCE.id, private_testing: true, entries: pswEntries('o') } as Contest)).toBe(210197);
});
it('owner T2 rank 1 wins ₹1381904 and T1 ₹49', () => {
  const res = pswResults();
  const own = pswEntries('o').filter(e=>e.userId==='o').map(e=>[e.team,res.find(r=>r.entryId===e.id)?.payout,res.find(r=>r.entryId===e.id)?.rank]);
  expect(own).toEqual([['T2',1381904,1],['T1',49,58736]]);
  expect(PSW_OWNER_WINNING).toBe(1381953);
  expect(tierAmount(PSW_TIERS, 1)).toBe(1381904);
  expect(tierAmount(PSW_TIERS, 58736)).toBe(49);
});
it('eleven players total 976.5 with H Knight C and A Learoyd VC', () => {
  const entry=pswEntries('o')[0]!;
  const t = pswFirstTeam(PSW_REFERENCE.id, entry, ['Perth Scorchers Women','Sydney Thunder Women'])!;
  expect(t.entry.players).toHaveLength(11);
  expect(t.entry.players.find(p => p.id === t.entry.captain)?.name).toBe('H Knight');
  expect(t.entry.players.find(p => p.id === t.entry.viceCaptain)?.name).toBe('A Learoyd');
  expect(t.entry.players.reduce((s, p, i) => s + (t.scores[i]?.pts ?? 0) * (p.id === t.entry.captain ? 2 : p.id === t.entry.viceCaptain ? 1.5 : 1), 0)).toBeCloseTo(976.5);
  expect(t.dreamIds).toHaveLength(9);
});
