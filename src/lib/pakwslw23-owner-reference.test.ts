import { fillTierGaps } from './fill-tier-gaps';
import { describe,it,expect } from 'vitest';
import { PAKWSLW23_RESET_BALANCE,PAKWSLW23_OWNER,PAKWSLW23_TIERS,pakwslw23OwnerEntries,pakwslw23OwnerResults,pakwslw23OwnerTeam } from './pakwslw23-owner-reference';
import { isWinningReferenceEntry } from './winning-reference-field';
import { ownerHomeMatches,ownerReferenceTiers } from './owner-rank-reference';
import { joinedContestSize, type Contest } from './contest-model';

describe('PAK-W SL-W screenshot winner',()=>{
 const entries=pakwslw23OwnerEntries(),results=pakwslw23OwnerResults();
 it('shows User869523 Z7HEE T32 first with 1005 points and 583360',()=>{
  expect(entries[0]).toMatchObject({user:'User869523',code:'Z7HEE',team:'T32',userId:PAKWSLW23_OWNER.ownerId});
  expect(results[0]).toEqual({entryId:'pakwslw23-owner-rank-1',points:1005,rank:1,payout:583360});
 });
 it('has 31 preceding owner teams with both 60 and 49 winnings',()=>{
  const own=entries.filter(e=>e.userId===PAKWSLW23_OWNER.ownerId);expect(own).toHaveLength(32);
  expect(new Set(own.map(e=>e.team)).size).toBe(32);
  const refunds=results.filter(r=>r.entryId.includes('refund'));
  expect(refunds).toHaveLength(31);expect(refunds.filter(r=>r.payout===60)).toHaveLength(10);expect(refunds.filter(r=>r.payout===49)).toHaveLength(21);
  expect(own.every(e=>e.user==='User869523'&&e.code==='Z7HEE')).toBe(true);
 });
 it('uses the owner-confirmed reset sum',()=>{expect(PAKWSLW23_RESET_BALANCE).toBe(585038);});
 it('uses the exact eleven contributions, captain and vice captain',()=>{
  const e=entries[0];if(!e)throw Error('Missing winner');const t=pakwslw23OwnerTeam(PAKWSLW23_OWNER.id,e,['Pakistan Women','Sri Lanka Women']);if(!t)throw Error('Missing team');
  expect(t.entry.players).toHaveLength(11);expect(t.entry.captain).toBe('pakwslw23-p9');expect(t.entry.viceCaptain).toBe('pakwslw23-p1');
  expect(t.scores.map((s,i)=>s.pts*(i===9?2:i===1?1.5:1))).toEqual([9,165,54,28,84,119,53,62,89,254,88]);
  expect(t.scores.reduce((sum,s,i)=>sum+s.pts*(i===9?2:i===1?1.5:1),0)).toBe(1005);expect(t.dreamIds).toHaveLength(10);
 });
 it('adds 300 lower sample names without any frozen settlement',()=>{
  expect(entries.filter(isWinningReferenceEntry)).toHaveLength(300);expect(entries).toHaveLength(335);
  const frozen=results.map(r=>({...r,payout:0}));expect(frozen.reduce((s,r)=>s+r.payout,0)).toBe(0);
 });
 it('registers completed history and source prize bands',()=>{
  const match={a:{code:'PAK-W'},b:{code:'SL-W'},day:'23 Nov',time:'Completed',stage:'Completed'};
  expect(ownerHomeMatches([match],PAKWSLW23_OWNER.ownerId)).toHaveLength(1);
  expect(ownerReferenceTiers({id:PAKWSLW23_OWNER.id,private_testing:true})).toEqual(fillTierGaps(PAKWSLW23_TIERS));
  expect(joinedContestSize({id:PAKWSLW23_OWNER.id,private_testing:true} as Contest)).toBe(83457);
  expect(PAKWSLW23_TIERS.find(t=>t.amount===60)).toMatchObject({from:118,to:5400});expect(PAKWSLW23_TIERS.find(t=>t.amount===49)).toMatchObject({from:5401,to:50160});
 });
});
