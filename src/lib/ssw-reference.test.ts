import { expect, it } from 'vitest';
import { SSW_TIERS, sswResults, sswEntries, sswFirstTeam, SSW_REFERENCE } from './ssw-reference';
import { tierAmount } from './prize-breakup';
it('white reference rows start at rank 1 then rank 3, separate from the three owned teams',()=>{
  const owned=new Set(sswEntries('o').filter(e=>e.userId==='o').map(e=>e.id));
  const white=sswResults().filter(r=>!owned.has(r.entryId)).sort((a,b)=>(a.rank??Infinity)-(b.rank??Infinity));
  expect(white.slice(0,2).map(r=>r.rank)).toEqual([1,3]);
  expect(sswEntries('o').find(e=>e.id===white[0]?.entryId)?.user).toBe('User484118xa');
  expect(white[0]?.payout).toBe(822112);
});
it('T1 T2 and rank-two T3 belong to the same reference user and code',()=>{
  const own=sswEntries('o').filter(e=>e.userId==='o');
  expect(own).toHaveLength(3);
  expect(own.map(e=>[e.team,e.user,e.code])).toEqual([
    ['T2','User159687kL','B78G5'],['T3','User159687kL','B78G5'],['T1','User159687kL','B78G5'],
  ]);
});
it('owner T3 is #2 with the existing ₹1,00,000 rank-two prize',()=>{
  expect(sswResults().find(r=>r.entryId==='owner-ssw-rank-1')).toEqual({entryId:'owner-ssw-rank-1',points:1165,rank:2,payout:100000});
  expect(tierAmount(SSW_TIERS,2)).toBe(100000);
});
it('remaining owner T1 and T2 each win ₹49',()=>{
  expect(sswResults().find(r=>r.entryId==='owner-ssw-rank-0')?.payout).toBe(49);
  expect(sswResults().find(r=>r.entryId==='owner-ssw-t1')?.payout).toBe(49);
  expect(tierAmount(SSW_TIERS,31420)).toBe(49);
  expect(sswEntries('o').filter(e=>e.userId==='o').map(e=>e.team)).toEqual(['T2','T3','T1']);
});
it('replacement wallet is only the three current winnings, not the old balance',()=>{
  const ownIds=new Set(sswEntries('o').filter(e=>e.userId==='o').map(e=>e.id));
  expect(sswResults().filter(r=>ownIds.has(r.entryId)).reduce((sum,r)=>sum+(r.payout??0),0)).toBe(100098);
});
it('T2 lower-band display points stay below T3 and above the next ���49 T1',()=>{
  const results=sswResults();
  expect(results.find(r=>r.entryId==='owner-ssw-rank-0')?.points).toBe(703);
  expect(results.find(r=>r.entryId==='owner-ssw-t1')?.points).toBe(702.5);
  expect(results.find(r=>r.entryId==='owner-ssw-rank-1')?.points).toBe(1165);
  expect(tierAmount(SSW_TIERS,results.find(r=>r.entryId==='owner-ssw-rank-0')?.rank??0)).toBe(49);
});
it('corrected lower-band T2 does not reuse the old first-prize roster',()=>{
  const entry=sswEntries('o').find(e=>e.team==='T2');
  if(!entry) throw new Error('T2 missing');
  const t=sswFirstTeam(SSW_REFERENCE.id,entry,['Sydney Thunder Women','Sydney Sixers Women']);
  expect(t).toBeNull();
});
it('uploaded T3 roster totals 1165 with Gardner C and Bray VC',()=>{
  const entry=sswEntries('o').find(e=>e.team==='T3');
  if(!entry) throw new Error('T3 missing');
  const t=sswFirstTeam(SSW_REFERENCE.id,entry,['Sydney Thunder Women','Sydney Sixers Women']);
  if(!t) throw new Error('T3 roster missing');
  expect(t.entry.players.find(p=>p.id===t.entry.viceCaptain)?.name).toBe('C Bray');
  expect(t.entry.players.reduce((sum,p,i)=>sum+(t.scores[i]?.pts??0)*(p.id===t.entry.captain?2:p.id===t.entry.viceCaptain?1.5:1),0)).toBe(1165);
});
