import { expect, it } from 'vitest';
import { NZIND13_REFERENCE, NZIND13_OLD_WINNING, NZIND13_TIERS, NZIND13_OWNER_TOTAL, nzind13Entries, nzind13Results, nzind13FirstTeam } from './nzind13-reference';
import { joinedContestSize, type Contest } from './contest-model';
import { playerPortrait } from './player-portraits';

it('owner T7 is rank 2 with ₹620000; T2/T3 ₹60, other teams ₹49',()=>{
  const owner=nzind13Entries('owner').filter(e=>e.userId==='owner');
  expect(owner.map(e=>e.team).sort()).toEqual(['T1','T2','T3','T4','T5','T6','T7']);
  const res=nzind13Results();
  expect(res.find(r=>r.entryId==='owner-nzind13-rank-1')).toEqual({entryId:'owner-nzind13-rank-1',points:1787,rank:2,payout:620000});
  const pay=(t:string)=>res.find(r=>r.entryId===owner.find(e=>e.team===t)!.id)!.payout;
  expect([pay('T2'),pay('T3')]).toEqual([60,60]);
  expect(['T1','T4','T5','T6'].map(pay)).toEqual([49,49,49,49]);
  expect(NZIND13_OWNER_TOTAL).toBe(620316);
  expect(NZIND13_OLD_WINNING).toBe(60);
  expect(nzind13Entries('owner')[0]?.userId).toBeUndefined();
});
it('T7 eleven players total 1787 with Henry C, Fisher VC, 9 DT, all photos',()=>{
  const entry=nzind13Entries('owner')[1]!;
  const team=nzind13FirstTeam(NZIND13_REFERENCE.id,entry,['New Zealand','India'])!;
  expect(team.entry.players).toHaveLength(11);
  expect(team.entry.players.find(p=>p.id===team.entry.captain)?.name).toBe('M Henry');
  expect(team.entry.players.find(p=>p.id===team.entry.viceCaptain)?.name).toBe('M Fisher');
  expect(team.scores.reduce((s,x,i)=>s+x.pts*(i===7?2:i===10?1.5:1),0)).toBe(1787);
  expect(team.dreamIds).toHaveLength(9);
  for(const p of team.entry.players) expect(playerPortrait(p.name),p.name).toBeTruthy();
});
it('field 312555 teams and ₹49 ends at 168048',()=>{
  expect(joinedContestSize({id:NZIND13_REFERENCE.id,private_testing:true} as Contest)).toBe(312555);
  expect(NZIND13_TIERS.find(t=>t.amount===49)?.to).toBe(168048);
});
