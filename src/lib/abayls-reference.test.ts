import { expect, it } from 'vitest';
import { ABAYLS_REFERENCE, ABAYLS_OLD_WINNING, ABAYLS_TIERS, abaylsEntries, abaylsResults, abaylsFirstTeam } from './abayls-reference';
import { joinedContestSize, type Contest, viewerDisplayPayouts } from './contest-model';
import { playerPortrait } from './player-portraits';

it('owner T1 gets first rank and exact screenshot winning ₹430844.8',()=>{
  const owner=abaylsEntries('owner').filter(e=>e.userId==='owner');
  expect(owner).toHaveLength(1);
  expect(owner[0]?.team).toBe('T1');
  expect(abaylsResults().find(r=>r.entryId===owner[0]?.id)).toEqual({entryId:'owner-abayls-rank-0',points:1002,rank:1,payout:430844.8});
  expect(ABAYLS_REFERENCE.winning).toBe(430844.8);
});
it('old winning becomes ₹60 for owner only without changing frozen payouts',()=>{
  expect(ABAYLS_OLD_WINNING).toBe(60);
  const frozen=[{entryId:'owner-rdc-rank-0',points:null,rank:null,payout:0}];
  const contest={finalized_at:'2026-11-11',entries:[{id:'owner-rdc-rank-0',userId:'owner'}],final_snapshot:{presentationPayouts:{owner:{'owner-rdc-rank-0':ABAYLS_OLD_WINNING}}}} as unknown as Contest;
  expect(viewerDisplayPayouts(contest,frozen,'owner')[0]?.payout).toBe(60);
  expect(viewerDisplayPayouts(contest,frozen,'other')[0]?.payout).toBe(0);
  expect(frozen[0]?.payout).toBe(0);
});
it('all eleven screenshot contributions total 1002 with Holder C and Russell VC',()=>{
  const entry=abaylsEntries('owner')[0];
  if(!entry) throw new Error('Missing owner');
  const team=abaylsFirstTeam(ABAYLS_REFERENCE.id,entry,['Arabian Aces','Yas Lions']);
  if(!team) throw new Error('Missing team');
  expect(team.entry.players).toHaveLength(11);
  expect(team.entry.players.find(p=>p.id===team.entry.captain)?.name).toBe('J Holder');
  expect(team.entry.players.find(p=>p.id===team.entry.viceCaptain)?.name).toBe('A Russell');
  expect(team.scores.reduce((sum,s,i)=>sum+s.pts*(i===2?2:i===5?1.5:1),0)).toBe(1002);
  expect(team.dreamIds).toHaveLength(9);
  for(const p of team.entry.players) expect(playerPortrait(p.name),p.name).toBeTruthy();
});
it('screenshot field has 61989 teams and ₹49 ends at 36323',()=>{
  expect(joinedContestSize({id:ABAYLS_REFERENCE.id,private_testing:true} as Contest)).toBe(61989);
  expect(ABAYLS_TIERS.find(t=>t.amount===49)?.to).toBe(36323);
});