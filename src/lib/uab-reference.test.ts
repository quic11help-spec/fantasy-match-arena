import { expect, it } from 'vitest';
import { UAB_REFERENCE, UAB_TIERS, UAB_OWNER_WINNING, uabEntries, uabResults, uabFirstTeam } from './uab-reference';
import { tierAmount } from './prize-breakup';
import { joinedContestSize, type Contest } from './contest-model';

it('UAB EME reference counts 53597 teams', () => {
  expect(joinedContestSize({ id: UAB_REFERENCE.id, private_testing: true, entries: uabEntries('o') } as Contest)).toBe(53597);
});
it('owner T2 rank 2 wins ₹55000 and T1 ₹60, replacing rank-one ownership', () => {
  const res = uabResults();
  const own = uabEntries('o').filter(e=>e.userId==='o').map(e=>[e.team,res.find(r=>r.entryId===e.id)?.payout,res.find(r=>r.entryId===e.id)?.rank]);
  expect(own).toEqual([['T2',55000,2],['T1',60,122]]);
  expect(UAB_OWNER_WINNING).toBe(55060);
  expect(tierAmount(UAB_TIERS, 1)).toBe(373318.4);
});
it('eleven players total 1085.5 with S Hetmyer C and C Green VC', () => {
  const entry=uabEntries('o').find(e=>e.id==='owner-uab-rank-0');
  if(!entry) throw new Error('Missing reference');
  const t = uabFirstTeam(UAB_REFERENCE.id, entry, ['UAE Bulls', 'Emirates Eagles']);
  if(!t) throw new Error('Missing roster');
  expect(t.entry.players).toHaveLength(11);
  expect(t.entry.players.find(p => p.id === t.entry.captain)?.name).toBe('S Hetmyer');
  expect(t.entry.players.find(p => p.id === t.entry.viceCaptain)?.name).toBe('C Green');
  expect(t.entry.players.reduce((s, p, i) => s + (t.scores[i]?.pts ?? 0) * (p.id === t.entry.captain ? 2 : p.id === t.entry.viceCaptain ? 1.5 : 1), 0)).toBeCloseTo(1085.5);
});

it('uploaded rank-two eleven-player roster totals 1078.5 with Hetmyer C and Pollard VC',()=>{
  const entry=uabEntries('o').find(e=>e.id==='owner-uab-rank-1');
  if(!entry) throw new Error('Missing T2');
  const t=uabFirstTeam(UAB_REFERENCE.id,entry,['UAE Bulls','Emirates Eagles']);
  if(!t) throw new Error('Missing T2 roster');
  expect(t.entry.players).toHaveLength(11);
  expect(t.entry.players.map(p=>p.name)).toEqual(['A Fletcher','A Donald','S Hetmyer','K Pollard','R Powell','K Mayers','S Narine','S Khan','M Amir','T Boult','H Razzaq']);
  expect(t.entry.players.find(p=>p.id===t.entry.captain)?.name).toBe('S Hetmyer');
  expect(t.entry.players.find(p=>p.id===t.entry.viceCaptain)?.name).toBe('K Pollard');
  expect(t.scores.reduce((s,r,i)=>s+r.pts*(t.entry.players[i]?.id===t.entry.captain?2:t.entry.players[i]?.id===t.entry.viceCaptain?1.5:1),0)).toBe(1078.5);
  expect(t.dreamIds).toHaveLength(9);
});

it('uploaded owner T1 totals 987.5, including C/VC once, with owner-supplied rank 122 and ₹60',()=>{
  const entry=uabEntries('o').find(e=>e.id==='owner-uab-t1');
  if(!entry) throw new Error('Missing owner T1');
  const t=uabFirstTeam(UAB_REFERENCE.id,entry,['UAE Bulls','Emirates Eagles']);
  if(!t) throw new Error('Missing uploaded T1 roster');
  expect(t.entry.players).toHaveLength(11);
  expect(t.entry.players.map(p=>p.name)).toEqual(['A Fletcher','S Hetmyer','A Hales','K Pollard','R Powell','K Nafay','C Green','K Mayers','S Narine','M Amir','H Razzaq']);
  expect(t.entry.players.find(p=>p.id===t.entry.captain)?.name).toBe('S Hetmyer');
  expect(t.entry.players.find(p=>p.id===t.entry.viceCaptain)?.name).toBe('R Powell');
  const contributions=t.scores.map((s,i)=>s.pts*(t.entry.players[i]?.id===t.entry.captain?2:t.entry.players[i]?.id===t.entry.viceCaptain?1.5:1));
  expect(contributions).toEqual([52,348,10,85,154.5,29,29,-3,42,100,141]);
  expect(contributions.reduce((sum,pts)=>sum+pts,0)).toBe(987.5);
  expect(uabResults().find(r=>r.entryId===entry.id)).toEqual({entryId:entry.id,points:987.5,rank:122,payout:60});
});
