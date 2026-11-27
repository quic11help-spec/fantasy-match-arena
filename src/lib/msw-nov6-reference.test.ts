import { expect, it } from 'vitest';
import { MSW_NOV6_REFERENCE as R, MSW_NOV6_TIERS, mswNov6Entries, mswNov6Results, mswNov6FirstTeam } from './msw-nov6-reference';
import { joinedContestSize, contribution, type Contest } from './contest-model';
import { ownerContestVisible } from './owner-rank-reference';

it('requested account T1 replaces the screenshot winner at first rank for 1039040',()=>{
  expect(mswNov6Entries()[0]).toMatchObject({user:'User770620YF',code:'D7NA8',team:'T1',userId:R.viewerId});
  expect(mswNov6Entries().some(e=>e.user==='User571958')).toBe(false);
  expect(mswNov6Results()[0]).toMatchObject({points:1094.5,rank:1,payout:1039040});
});
it('T2 keeps supplied points/rank and receives the requested 49 correction',()=>{
  expect(mswNov6Entries()[1]?.team).toBe('T2');
  expect(mswNov6Results()[1]).toMatchObject({points:645,rank:144959,payout:49});
});
it('preserves 50000 balance and adds both winnings to balance and winning balance',()=>{
  const credit=R.winning+R.extra;
  expect(credit).toBe(1039089);
  expect(50000+credit).toBe(1089089);
  expect(0+credit).toBe(1039089);
});
it('mega field has 155463 spots and first prize is 1039040',()=>{
  expect(joinedContestSize({id:R.id,private_testing:true} as Contest)).toBe(155463);
  expect(MSW_NOV6_TIERS[0]?.amount).toBe(1039040);
});
it('eleven-player screenshot totals 1094.5 with Perry C Gardner VC and ten DT',()=>{
  const entry=mswNov6Entries()[0];
  if(!entry) throw new Error('Missing T1');
  const team=mswNov6FirstTeam(R.id,entry,['Melbourne Stars Women','Sydney Sixers Women']);
  if(!team) throw new Error('Missing roster');
  expect(team.entry.players).toHaveLength(11);
  expect(team.entry.players.find(p=>p.id===team.entry.captain)?.name).toBe('E Perry');
  expect(team.entry.players.find(p=>p.id===team.entry.viceCaptain)?.name).toBe('A Gardner');
  expect(team.entry.players.reduce((s,p)=>s+(contribution(team.entry,p,team.scores)?.effective??0),0)).toBe(1094.5);
  expect(team.dreamIds).toHaveLength(10);
});
it('superseded fixture selection only affects requested account on November 6',()=>{
  const match={a:{code:'MS-W'},b:{code:'SS-W'},day:'6 Nov'};
  expect(ownerContestVisible({id:'other',match},R.viewerId)).toBe(false);
  expect(ownerContestVisible({id:R.id,match},R.viewerId)).toBe(true);
  expect(ownerContestVisible({id:'other',match},'unrelated')).toBe(true);
  expect(ownerContestVisible({id:'other',match:{...match,day:'7 Nov'}},R.viewerId)).toBe(true);
});