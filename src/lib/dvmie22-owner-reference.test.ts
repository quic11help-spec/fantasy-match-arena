import { fillTierGaps } from './fill-tier-gaps';
import { describe,it,expect } from 'vitest';
import { DVMIE22_OWNER,DVMIE22_ROSTER,DVMIE22_TIERS,dvmie22OwnerEntries,dvmie22OwnerResults,dvmie22OwnerTeam } from './dvmie22-owner-reference';
import { contribution,joinedContestSize,referenceDisplayResults,type Contest } from './contest-model';
import { ownerHomeMatches,ownerReferenceTiers } from './owner-rank-reference';
import { completedReferenceTeam } from './completed-reference-team';
import { isWinningReferenceEntry } from './winning-reference-field';
import { playerPortrait } from './player-portraits';
describe('DV MIE supplied completed winner',()=>{
 it('keeps exact T3 winner name, points and prize',()=>{expect(dvmie22OwnerEntries()[0]).toMatchObject({user:'User934320oD',code:'XP9ID',team:'T3',userId:DVMIE22_OWNER.ownerId});expect(dvmie22OwnerResults()[0]).toEqual({entryId:'dvmie22-owner-rank-1',points:1057,rank:1,payout:522416});});
 it('shows both preceding owner teams at 49 with points and ₹49-band ranks',()=>{const own=dvmie22OwnerEntries().filter(e=>e.userId===DVMIE22_OWNER.ownerId);expect(own.map(e=>e.team)).toEqual(['T3','T1','T2']);const rs=own.slice(1).map(e=>dvmie22OwnerResults().find(r=>r.entryId===e.id));expect(rs).toMatchObject([{payout:49,points:702.5,rank:38412},{payout:49,points:731,rank:29870}]);for(const r of rs){if(!r || r.rank == null)throw Error('Missing refund rank');expect(r.rank).toBeGreaterThanOrEqual(4846);expect(r.rank).toBeLessThanOrEqual(44425);}});
 it('has 300 lower names with descending points and ranks',()=>{const ids=new Set(dvmie22OwnerEntries().filter(isWinningReferenceEntry).map(e=>e.id));const rows=dvmie22OwnerResults().filter(r=>ids.has(r.entryId));expect(rows).toHaveLength(300);expect(rows[0]).toMatchObject({rank:6,points:1023.5});expect(rows.at(-1)).toMatchObject({rank:305,points:874});});
 it('preserves all eleven player contributions and C VC',()=>{const e=dvmie22OwnerEntries()[0];if(!e)throw Error('No winner');const t=dvmie22OwnerTeam(DVMIE22_OWNER.id,e,['Desert Vipers','MI Emirates']);if(!t)throw Error('No team');expect(t.entry.players).toHaveLength(11);expect(t.entry.captain).toBe('dvmie22-p0');expect(t.entry.viceCaptain).toBe('dvmie22-p2');expect(t.entry.players.map(p=>contribution(t.entry,p,t.scores)?.effective)).toEqual([196,63,162,83,53,59,144,46,92,49,110]);expect(t.entry.players.reduce((s,p)=>s+(contribution(t.entry,p,t.scores)?.effective??0),0)).toBe(1057);expect(t.dreamIds).toHaveLength(8);});
 it('registers fixture size prize bands home and team projection',()=>{const match={a:{code:'DV',name:'Desert Vipers'},b:{code:'MIE',name:'MI Emirates'},day:'22 Nov',stage:'Completed',time:'Completed'};const c={id:DVMIE22_OWNER.id,match,private_testing:true,final_snapshot:{},entries:dvmie22OwnerEntries()} as unknown as Contest;expect(joinedContestSize(c)).toBe(74311);expect(ownerReferenceTiers(c)).toEqual(fillTierGaps(DVMIE22_TIERS));expect(ownerHomeMatches([match],DVMIE22_OWNER.ownerId)).toHaveLength(1);const e=c.entries[0];if(!e)throw Error('No entry');expect(completedReferenceTeam(c,e)?.entry.players).toHaveLength(11);expect(referenceDisplayResults({...c,finalized_at:'2026-11-22',final_snapshot:{points:[],results:dvmie22OwnerResults(),dreamPlayerIds:[],capturedAt:'2026-11-22'}},dvmie22OwnerResults()).find(r=>r.entryId==='dvmie22-owner-refund-t1')?.points).toBe(702.5);expect(DVMIE22_TIERS.find(t=>t.from===4846)).toMatchObject({to:44425,amount:49});});
 it('all supplied faces use fixture-scoped photos',()=>{for(const [i,[name]] of DVMIE22_ROSTER.entries())expect(playerPortrait(name,`dvmie22-p${i}`)).toMatch(/__l5e\/assets-v1/);});
 it('adds screenshot T6 rank two without changing the owner or first prize',()=>{
  const entry=dvmie22OwnerEntries().find(e=>e.id==='dvmie22-owner-rank-2');
  if(!entry)throw Error('No rank two');
  expect(entry).toMatchObject({user:'User875766AF',code:'URJDJ',team:'T6'});
  expect(entry.userId).toBeUndefined();
  expect(dvmie22OwnerResults().find(r=>r.entryId===entry.id)).toEqual({entryId:entry.id,rank:2,points:1040,payout:70000});
  const team=dvmie22OwnerTeam(DVMIE22_OWNER.id,entry,['Desert Vipers','MI Emirates']);
  if(!team)throw Error('No rank two roster');
  expect(team.entry.players.map(p=>p.name)).toEqual(['N Pooran','J Clarke','K Perera','M Waseem','S Khan','T Curran','K Taneer','R Khan','C Jordan','N Shah','Z Khan']);
  expect(team.entry.captain).toBe('dvmie22-r2-p3');
  expect(team.entry.viceCaptain).toBe('dvmie22-r2-p2');
  const points=team.entry.players.map(p=>contribution(team.entry,p,team.scores)?.effective);
  expect(points).toEqual([98,63,162,166,53,17,76,59,144,92,110]);
  expect(points.reduce<number>((sum,p)=>sum+(p??0),0)).toBe(1040);
  expect(team.dreamIds).toHaveLength(10);
 });
 it('reuses unchanged rank-one faces and preserves the supplied rank-two silhouette',()=>{
  expect(playerPortrait('N Pooran','dvmie22-r2-p0')).toBe(playerPortrait('N Pooran','dvmie22-p0'));
  expect(playerPortrait('T Curran','dvmie22-r2-p5')).toMatch(/__l5e\/assets-v1/);
  expect(playerPortrait('K Taneer','dvmie22-r2-p6')).toBeUndefined();
 });
});
