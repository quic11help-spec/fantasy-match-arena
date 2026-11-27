import { expect, it } from 'vitest';
import { RDC_REFERENCE, RDC_TIERS, RDC_OWNER_WINNING, rdcEntries, rdcResults, rdcFirstTeam } from './rdc-reference';
import { tierAmount } from './prize-breakup';
import { joinedContestSize, type Contest } from './contest-model';
import { playerPortrait } from './player-portraits';

it('RDC UAB reference counts 82221 teams', () => {
  expect(joinedContestSize({ id: RDC_REFERENCE.id, private_testing: true, entries: rdcEntries('o') } as Contest)).toBe(82221);
});
it('owner T1 rank 1 wins ₹591408', () => {
  const res = rdcResults();
  const own = rdcEntries('o').filter(e=>e.userId==='o').map(e=>[e.team,res.find(r=>r.entryId===e.id)?.payout,res.find(r=>r.entryId===e.id)?.rank]);
  expect(own).toEqual([['T1',591408,1]]);
  expect(RDC_OWNER_WINNING).toBe(591408);
  expect(tierAmount(RDC_TIERS, 1)).toBe(591408);
  expect(tierAmount(RDC_TIERS, 49427)).toBe(49);
});
it('eleven players total 944 with S Khan C and S Rutherford VC, all with photos', () => {
  const t = rdcFirstTeam(RDC_REFERENCE.id, rdcEntries('o')[0]!, ['Royal Desert Champions','UAE Bulls'])!;
  expect(t.entry.players).toHaveLength(11);
  expect(t.entry.players.find(p => p.id === t.entry.captain)?.name).toBe('S Khan');
  expect(t.entry.players.find(p => p.id === t.entry.viceCaptain)?.name).toBe('S Rutherford');
  expect(t.entry.players.reduce((s, p, i) => s + (t.scores[i]?.pts ?? 0) * (p.id === t.entry.captain ? 2 : p.id === t.entry.viceCaptain ? 1.5 : 1), 0)).toBeCloseTo(944);
  expect(t.dreamIds).toHaveLength(8);
  for (const p of t.entry.players) expect(playerPortrait(p.name), p.name).toBeTruthy();
});
