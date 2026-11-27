import { fillTierGaps } from './fill-tier-gaps';
import { describe,expect,it } from 'vitest';
import { INDAPKS23_OWNER, INDAPKS23_TIERS, indapks23OwnerEntries, indapks23OwnerResults } from './indapks23-owner-reference';
import { completedReferenceTeam } from './completed-reference-team';
import { contribution,joinedContestSize,type Contest } from './contest-model';
import { ownerHomeMatches,ownerReferenceTiers } from './owner-rank-reference';
import { myContestCards } from './my-contests';
import { isWinningReferenceEntry } from './winning-reference-field';
import { playerPortrait } from './player-portraits';

describe('IND-A PKS owner screenshot',()=>{
  const entries=indapks23OwnerEntries(),results=indapks23OwnerResults();
  const match={id:'owner-indapks23-completed',matchKey:'owner-indapks23-reference',a:{code:'IND-A',flag:'IND-A',name:'India A'},b:{code:'PKS',flag:'PKS',name:'Pakistan Shaheens'},day:'23 Nov',time:'Completed',stage:'Completed',format:'ODI',league:''};
  const contest={id:INDAPKS23_OWNER.id,match_key:match.matchKey,provider_id:null,match,title:'Guaranteed',prize:INDAPKS23_OWNER.prize,entry_fee:49,total_spots:106165,entries,private_testing:true,finalized_at:'2026-11-23',final_snapshot:{points:[],results:results.map(r=>({...r,payout:0})),referenceResults:results,dreamPlayerIds:[],capturedAt:'2026-11-23'}} as Contest;
  it('keeps screenshot T4 owner rank one and exact winnings',()=>{
    expect(entries[0]).toMatchObject({user:'User739277RC',code:'M5AL4',team:'T4',userId:INDAPKS23_OWNER.ownerId});
    expect(results[0]).toEqual({entryId:'indapks23-owner-rank-1',points:1756.5,rank:1,payout:719920});
  });
  it('keeps exactly three additional 49 teams',()=>{
    const own=entries.filter(e=>e.userId===INDAPKS23_OWNER.ownerId);
    expect(own.map(e=>e.team)).toEqual(['T4','T1','T2','T3']);
    for(const e of own.slice(1)) {expect(e.user).toBe('User739277RC');const r=results.find(r=>r.entryId===e.id);expect(r?.payout).toBe(49);expect(r?.rank).toBeGreaterThanOrEqual(11189);expect(r?.rank).toBeLessThanOrEqual(60816);}
    expect(own.reduce((sum,e)=>sum+(results.find(r=>r.entryId===e.id)?.payout??0),0)).toBe(720067);
  });
  it('shares the eleven screenshot contributions with Stats and team',()=>{
    const e=entries[0];if(!e)throw Error('No winner');const t=completedReferenceTeam(contest,e);if(!t)throw Error('No team');
    expect(t.entry.players.map(p=>contribution(t.entry,p,t.scores)?.effective)).toEqual([9,106,570,154,161,117,134,92,85,105,223.5]);
    expect(t.entry.captain).toBe('indapks23-p2');expect(t.entry.viceCaptain).toBe('indapks23-p10');expect(t.dreamIds).toHaveLength(8);
    expect(t.scores.reduce((sum,s,i)=>sum+s.pts*(i===2?2:i===10?1.5:1),0)).toBe(1756.5);
  });
  it('includes 300 lower display names and no settlement payouts',()=>{
    expect(entries.filter(isWinningReferenceEntry)).toHaveLength(300);expect(entries).toHaveLength(308);
    expect(contest.final_snapshot?.results.every(r=>r.payout===0)).toBe(true);
    expect(results.at(-1)).toMatchObject({rank:305,points:1571.5,payout:100});
  });
  it('registers the prize ladder, four-team total and completed history',()=>{
    expect(joinedContestSize(contest)).toBe(106165);expect(ownerReferenceTiers(contest)).toEqual(fillTierGaps(INDAPKS23_TIERS));
    expect(myContestCards([contest],INDAPKS23_OWNER.ownerId)[0]?.won).toBe('₹7,20,067');
    expect(ownerHomeMatches([match],INDAPKS23_OWNER.ownerId)).toHaveLength(1);
  });
  it('preserves the two supplied silhouettes and scopes nine source faces',()=>{
    expect(playerPortrait('R Nazir','indapks23-p0')).toBeUndefined();expect(playerPortrait('M Imran','indapks23-p6')).toBeUndefined();
    for(const [i,name] of [[1,'F Yousaf'],[2,'H Nawaz'],[3,'T Varma'],[4,'A Sharma'],[5,'S Ahamad'],[7,'S Shedge'],[8,'V Nigam'],[9,'H Rana'],[10,'A Raza']] as const) expect(playerPortrait(name,`indapks23-p${i}`)).toMatch(/__l5e\/assets-v1/);
  });
});