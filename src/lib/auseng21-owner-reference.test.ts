import { fillTierGaps } from './fill-tier-gaps';
import { describe,expect,it } from 'vitest';
import { AUSENG21_OWNER,AUSENG21_ROSTER,AUSENG21_TIERS,auseng21OwnerEntries,auseng21OwnerResults,auseng21OwnerTeam } from './auseng21-owner-reference';
import { completedReferenceTeam, completedStatsPresentation } from './completed-reference-team';
import { joinedContestSize,resultsFor,type Contest } from './contest-model';
import { ownerContestVisible,ownerHomeMatches,ownerReferenceTiers } from './owner-rank-reference';
import { playerPortrait } from './player-portraits';
describe('AUS ENG November 21 supplied winner',()=>{
  it('keeps User662144 8BTR9 T2 at rank one with 1248.5 and 1113952',()=>{
    expect(auseng21OwnerEntries()[0]).toMatchObject({user:'User662144',code:'8BTR9',team:'T2',userId:AUSENG21_OWNER.ownerId});
    expect(auseng21OwnerResults()[0]).toEqual({entryId:'auseng21-owner-rank-1',points:1248.5,rank:1,payout:1113952});
  });
  it('keeps 300 lower references with points and ranks',()=>{
    const rows=auseng21OwnerResults().filter(r=>r.entryId.includes('-reference-'));
    expect(rows).toHaveLength(300);expect(rows.at(-1)).toMatchObject({rank:305,points:1081.5,payout:60});
  });
  it('keeps owner T1 in 49 band with points and same identity',()=>{
    expect(auseng21OwnerEntries().filter(e=>e.userId===AUSENG21_OWNER.ownerId).map(e=>e.team)).toEqual(['T2','T1']);
    expect(auseng21OwnerResults().find(r=>r.entryId.endsWith('refund-t1'))).toMatchObject({rank:47996,points:810.5,payout:49});
  });
  it('scores supplied eleven contributions with Chaudhary C and Brook VC',()=>{
    const entry=auseng21OwnerEntries()[0];if(!entry)throw new Error('Missing winner');
    const team=auseng21OwnerTeam(AUSENG21_OWNER.id,entry,['Australia','England']);if(!team)throw new Error('Missing team');
    expect(resultsFor([team.entry],team.scores)[0]?.points).toBe(1248.5);
    expect(team.entry.players.find(p=>p.id===team.entry.captain)?.name).toBe('N Chaudhary');
    expect(team.entry.players.find(p=>p.id===team.entry.viceCaptain)?.name).toBe('H Brook');
    expect(team.dreamIds).toHaveLength(9);
    expect(team.dreamIds).toContain('auseng21-p2');
    expect(team.entry.players.map(p=>p.name)).toEqual(AUSENG21_ROSTER.map(r=>r[0]));
  });
  it('requires a dedicated saved portrait for every supplied face',()=>{
    AUSENG21_ROSTER.forEach(([name],i)=>expect(playerPortrait(name,`auseng21-p${i}`)).toMatch(/auseng21|__l5e\/assets-v1/));
    expect(playerPortrait('Not supplied','auseng21-p99')).toBeUndefined();
  });
  it('registers Completed team, prizes, field size and owner-only selection',()=>{
    const match={a:{code:'AUS',name:'Australia'},b:{code:'ENG',name:'England'},day:'21 Nov',stage:'Completed',time:'Completed'};
    const contest={id:AUSENG21_OWNER.id,private_testing:true,final_snapshot:{},match} as unknown as Contest;
    const entry=auseng21OwnerEntries()[0];if(!entry)throw new Error('Missing winner');
    expect(completedReferenceTeam(contest,entry)?.entry.players).toHaveLength(11);
    expect(joinedContestSize(contest)).toBe(169648);
    expect(ownerReferenceTiers(contest)).toEqual(fillTierGaps(AUSENG21_TIERS));
    expect(ownerHomeMatches([match],AUSENG21_OWNER.ownerId)).toHaveLength(1);
    expect(ownerContestVisible({id:'old-provider-contest',match},AUSENG21_OWNER.ownerId)).toBe(false);
    expect(ownerContestVisible({id:'old-provider-contest',match},'other-account')).toBe(true);
  });
  it('shares eleven exact portrait identities with Stats without changing frozen data',()=>{
    const entries=auseng21OwnerEntries();
    const contest={id:AUSENG21_OWNER.id,private_testing:true,entries,final_snapshot:{points:[]},match:{a:{name:'Australia'},b:{name:'England'}}} as unknown as Contest;
    const before=JSON.stringify(contest);
    const view=completedStatsPresentation(contest,[],[],entries[0]);
    expect(view.mine?.players.map(p=>p.id)).toEqual(AUSENG21_ROSTER.map((_,i)=>`auseng21-p${i}`));
    expect(view.scores.find(p=>p.name==='N Chaudhary')?.pts).toBe(194);
    expect(view.dreamIds).toHaveLength(9);
    expect(JSON.stringify(contest)).toBe(before);
  });
});