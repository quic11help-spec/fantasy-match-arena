import { fillTierGaps } from './fill-tier-gaps';
import { describe, expect, it } from 'vitest';
import { BHWASW22_OWNER, BHWASW22_TIERS, bhwasw22OwnerEntries, bhwasw22OwnerResults, bhwasw22OwnerTeam } from './bhwasw22-owner-reference';
import { contribution, joinedContestSize, type Contest } from './contest-model';
import { completedReferenceTeam } from './completed-reference-team';
import { ownerContestVisible, ownerHomeMatches, ownerReferenceTiers } from './owner-rank-reference';
import { myContestCards } from './my-contests';
import { isWinningReferenceEntry } from './winning-reference-field';
import { playerPortrait } from './player-portraits';

describe('BH-W AS-W screenshot rank-one presentation',()=>{
  const entries=bhwasw22OwnerEntries(), results=bhwasw22OwnerResults();
  const match={id:'owner-bhwasw22-completed',a:{code:'BH-W',flag:'BH-W',name:'Brisbane Heat Women'},b:{code:'AS-W',flag:'AS-W',name:'Adelaide Strikers Women'},day:'22 Nov',time:'Completed',stage:'Completed'};
  const contest={id:BHWASW22_OWNER.id,match,entries,private_testing:true,finalized_at:'2026-11-22',final_snapshot:{points:[],results:results.map(r=>({...r,payout:0})),referenceResults:results,dreamPlayerIds:[],capturedAt:'2026-11-22'}} as unknown as Contest;
  it('puts screenshot T15 and exact winner at rank 1',()=>{
    expect(entries[0]).toMatchObject({user:'JYOTHIY J SOLANKI',code:'0GVXY',team:'T15',userId:BHWASW22_OWNER.ownerId});
    expect(results[0]).toEqual({entryId:'bhwasw22-owner-rank-1',points:1188.5,rank:1,payout:790768});
  });
  it('keeps fourteen 49 teams and fifteen owner teams total',()=>{
    const own=entries.filter(e=>e.userId===BHWASW22_OWNER.ownerId);
    expect(own).toHaveLength(15);
    expect(own.slice(1).map(e=>e.team)).toEqual(Array.from({length:14},(_,i)=>`T${i+1}`));
    for(const e of own.slice(1)){
      expect(e.user).toBe('JYOTHIY J SOLANKI');expect(e.players).toHaveLength(0);
      const r=results.find(r=>r.entryId===e.id);if(!r||r.rank===null)throw Error('Missing owner rank');
      expect(r.payout).toBe(49);expect(r.rank).toBeGreaterThanOrEqual(23401);expect(r.rank).toBeLessThanOrEqual(70928);expect(r.points).toBeGreaterThan(0);
    }
    expect(own.reduce((sum,e)=>sum+(results.find(r=>r.entryId===e.id)?.payout??0),0)).toBe(791454);
  });
  it('projects eleven supplied players and exact contributions, captain and vice',()=>{
    const e=entries[0];if(!e)throw Error('Missing winner');
    const t=completedReferenceTeam(contest,e);if(!t)throw Error('Missing roster');
    expect(t.entry.players).toHaveLength(11);expect(t.entry.captain).toBe('bhwasw22-p3');expect(t.entry.viceCaptain).toBe('bhwasw22-p4');
    const points=t.entry.players.map(p=>contribution(t.entry,p,t.scores)?.effective);
    expect(points).toEqual([50,65,94,352,115.5,47,139,105,50,74,97]);expect(points.reduce<number>((sum,n)=>sum+(n??0),0)).toBe(1188.5);expect(t.dreamIds).toHaveLength(11);
    expect(bhwasw22OwnerTeam(contest.id,ownRefund(),['BH','AS'])).toBeNull();
  });
  it('shows 300 lower sample rows without creating accounts',()=>{
    const samples=entries.filter(isWinningReferenceEntry);expect(samples).toHaveLength(300);
    expect(results.find(r=>r.entryId===samples[0]?.id)).toMatchObject({rank:6,points:1170.5,payout:33000});
    expect(results.find(r=>r.entryId===samples.at(-1)?.id)).toMatchObject({rank:305,points:1021,payout:100});
  });
  it('registers prize bands and owner completed card, with frozen payouts zero',()=>{
    expect(joinedContestSize(contest)).toBe(133039);expect(ownerReferenceTiers(contest)).toEqual(fillTierGaps(BHWASW22_TIERS));
    expect(BHWASW22_TIERS.find(t=>t.from===23401)).toMatchObject({to:70928,amount:49,wasTo:67600});
    expect(myContestCards([contest],BHWASW22_OWNER.ownerId)).toHaveLength(0);
    expect(contest.final_snapshot?.results.every(r=>r.payout===0)).toBe(true);
    expect(ownerHomeMatches([match],BHWASW22_OWNER.ownerId)).toHaveLength(1);
    expect(ownerContestVisible({id:BHWASW22_OWNER.id,match},BHWASW22_OWNER.ownerId)).toBe(false);
    expect(ownerContestVisible({id:'older-unrelated-id',match},'other-viewer')).toBe(true);
  });
  it('keeps five original faces scoped and six screenshot silhouettes',()=>{
    for(const [i,name] of [[1,'Y Bhatia'],[2,'L Wolvaardt'],[3,'T McGrath'],[8,'L Hamilton'],[9,'M Schutt']] as const)expect(playerPortrait(name,`bhwasw22-p${i}`)).toMatch(/__l5e\/assets-v1/);
    for(const [i,name] of [[0,'G Redmayne'],[4,'M Penna'],[5,'S Ginger'],[6,'A Mushangwe'],[7,'A Wellington'],[10,'L Basingthwaighte']] as const)expect(playerPortrait(name,`bhwasw22-p${i}`)).toContain('player-silhouette.png');
  });
  function ownRefund(){const e=entries.find(e=>e.team==='T1'&&e.userId===BHWASW22_OWNER.ownerId);if(!e)throw Error('No T1');return e;}
});