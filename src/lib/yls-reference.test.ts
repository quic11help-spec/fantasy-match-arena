import { expect,it } from 'vitest';
import { YLS_REFERENCE,YLS_TIERS,ylsEntries,ylsResults,ylsFirstTeam } from './yls-reference';
import { tierAmount } from './prize-breakup';
import { joinedContestSize, type Contest } from './contest-model';
it('YLS reference counts the screenshot field of 30000 teams',()=>{
 expect(joinedContestSize({id:YLS_REFERENCE.id,private_testing:true,entries:ylsEntries('owner')} as Contest)).toBe(30000);
});
it('owner uses Sumit123 E0K7D T1 with tied rank-one payout ₹116900',()=>{
 const own=ylsEntries('owner').filter(e=>e.userId==='owner');
 expect(own.map(e=>[e.user,e.code,e.team])).toEqual([['Sumit123','E0K7D','T1']]);
 expect(ylsResults().slice(0,2).map(r=>[r.points,r.rank,r.payout])).toEqual([[873.5,1,116900],[873.5,1,116900]]);
 expect(((tierAmount(YLS_TIERS,1)??0)+(tierAmount(YLS_TIERS,2)??0))/2).toBe(116900);
});
it('adds this match winning to ₹60 for ₹116960 total',()=>{
 expect(60+YLS_REFERENCE.winning).toBe(116960);
});
it('eleven screenshot players total 873.5 with Shanaka captain and Hetmyer vice captain',()=>{
 const entry=ylsEntries('owner')[0];
 if(!entry) throw new Error('Missing team');
 const team=ylsFirstTeam(YLS_REFERENCE.id,entry,['Yas Lions','Emirates Eagles']);
 if(!team) throw new Error('Missing reference');
 expect(team.entry.players).toHaveLength(11);
 expect(team.entry.players.find(p=>p.id===team.entry.captain)?.name).toBe('D Shanaka');
 expect(team.entry.players.find(p=>p.id===team.entry.viceCaptain)?.name).toBe('S Hetmyer');
 expect(team.entry.players.reduce((sum,p,i)=>sum+(team.scores[i]?.pts??0)*(p.id===team.entry.captain?2:p.id===team.entry.viceCaptain?1.5:1),0)).toBe(873.5);
});
it('marks the nine Dream Team players shown in the real YLS team screenshot', async () => {
  const { ylsFirstTeam, ylsEntries, YLS_REFERENCE } = await import('./yls-reference');
  const team = ylsFirstTeam(YLS_REFERENCE.id, ylsEntries('owner')[0]!, ['Yas Lions', 'Emirates Eagles'])!;
  const names = team.entry.players.filter(p => team.dreamIds.includes(p.id)).map(p => p.name);
  expect(names).toEqual(['A Gous','S Hetmyer','R Powell','J Holder','K Mayers','D Shanaka','T Boult','H Viljoen','H Razzaq']);
});
