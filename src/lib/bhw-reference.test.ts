import { expect, it } from 'vitest';
import { BHW_REFERENCE, BHW_TIERS, bhwEntries, bhwFirstTeam, bhwResults } from './bhw-reference';
import { contribution, contestResults, shownResults, type Contest } from './contest-model';
import { myContestCards } from './my-contests';
import { ownerHomeMatches, OWNER_RANK_REFERENCE } from './owner-rank-reference';
import { tierAmount } from './prize-breakup';
const owner=OWNER_RANK_REFERENCE.ownerId;
const entries=bhwEntries(owner);
const contest: Contest={id:BHW_REFERENCE.id,match_key:'BH-W-HB-W@2026-11-07',provider_id:null,title:'Guaranteed',entry_fee:49,total_spots:98985,match:{id:'owner-bhw',format:'T20',league:'Women',a:{code:'BH-W',name:'Brisbane Heat Women',flag:'BHW'},b:{code:'HB-W',name:'Hobart Hurricanes Women',flag:'HBW'},day:'7 Nov',time:'Completed',start:1794039000000},entries,prize:BHW_REFERENCE.prize,private_testing:true,finalized_at:'2026-11-07T14:00:00Z',final_snapshot:{points:[],dreamPlayerIds:[],capturedAt:'2026-11-07T14:00:00Z',results:entries.map(e=>({entryId:e.id,points:null,rank:null,payout:0})),referenceResults:bhwResults()}};
it('owner T2 has #1 ₹627456 winning and 98985 contest spots',()=>{
 expect(entries.filter(e=>e.userId===owner).map(e=>e.team)).toEqual(['T2','T1']);
 expect(bhwResults()[0]).toEqual({entryId:'owner-bhw-rank-0',points:974,rank:1,payout:627456});
 expect(BHW_REFERENCE.spots).toBe(98985);
 expect(myContestCards([contest],owner)[0]?.won).toBe('₹49');
 expect(ownerHomeMatches(myContestCards([contest],owner),owner)[0]?.a.code).toBe('BH-W');
 expect(contestResults(contest,[]).every(r=>r.payout===0)).toBe(true);
});
it('owner second team T1 wins ₹49 only in presentation, without inventing a roster or settling money',()=>{
 const second=entries.find(e=>e.id==='owner-bhw-t1');
 expect(second?.userId).toBe(owner);
 expect(second?.team).toBe('T1');
 expect(second?.players).toEqual([]);
 expect(shownResults(contest,[],{userId:owner}).find(r=>r.entryId==='owner-bhw-t1')).toEqual({entryId:'owner-bhw-t1',points:684,rank:24876,payout:49});
 expect(contestResults(contest,[]).find(r=>r.entryId==='owner-bhw-t1')?.payout).toBe(0);
});
it('T1 sample rank remains inside the ₹49 band, without changing frozen points or rank',()=>{
 const sample=bhwResults().find(r=>r.entryId==='owner-bhw-t1');
 expect(sample?.rank).toBeGreaterThanOrEqual(10451);
 expect(sample?.rank).toBeLessThanOrEqual(56900);
 expect(tierAmount(BHW_TIERS,sample?.rank??0)).toBe(49);
 const frozen=contestResults(contest,[]).find(r=>r.entryId==='owner-bhw-t1');
 expect(frozen?.points).toBeNull();
 expect(frozen?.rank).toBeNull();
});
it('T2 eleven screenshot contributions total 974 with Bassingthwaighte C and Graham VC',()=>{
 const entry=entries[0]; if(!entry) throw new Error('Missing T2');
 const team=bhwFirstTeam(BHW_REFERENCE.id,entry,['Brisbane Heat Women','Hobart Hurricanes Women']); if(!team) throw new Error('Missing reference');
 expect(team.entry.players.map(p=>contribution(team.entry,p,team.scores)?.effective)).toEqual([16,48,171,96,30,37,58,134,66,50,268]);
 expect(team.entry.players.reduce((s,p)=>s+(contribution(team.entry,p,team.scores)?.effective??0),0)).toBe(974);
 expect(team.entry.players.find(p=>p.id===team.entry.captain)?.name).toBe('L Bassingthwaighte');
 expect(team.entry.players.find(p=>p.id===team.entry.viceCaptain)?.name).toBe('H Graham');
 expect(bhwFirstTeam('other-contest',entry,['a','b'])).toBeNull();
});
it('screenshot prize bands retain exact known amounts and growth',()=>{
 expect([1,2,3,4,5,22,29,37,46,56,106,186,10451,56900].map(r=>tierAmount(BHW_TIERS,r))).toEqual([627456,150000,80000,50000,25000,700,500,400,300,200,100,60,49,49]);
 expect(BHW_TIERS.at(-1)?.wasTo).toBe(30170);
});
it('previous-match viewer correction stays ₹49 after screenshot results, without changing frozen payouts',()=>{
 const corrected={...contest,final_snapshot:{...contest.final_snapshot,presentationPayouts:{[owner]:{'owner-bhw-rank-0':49}}}} as Contest;
 expect(shownResults(corrected,[],{userId:owner})[0]?.payout).toBe(49);
 expect(contestResults(corrected,[])[0]?.payout).toBe(0);
 expect(shownResults(corrected,[],{userId:'other-user'})[0]?.payout).toBe(627456);
});