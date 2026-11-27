import { describe, expect, it } from 'vitest';
import { BHWASW22_OWNER, BHWASW22_RANK2, bhwasw22Rank2Entries, bhwasw22OwnerResults, bhwasw22Rank2Team } from './bhwasw22-owner-reference';
import { contribution, joinedContestSize, type Contest } from './contest-model';
import { myContestCards } from './my-contests';
import { ownerContestVisible } from './owner-rank-reference';
import { isWinningReferenceEntry } from './winning-reference-field';

describe('BH AS rank-two owner screenshot',()=>{
  const entries=bhwasw22Rank2Entries(),results=bhwasw22OwnerResults();
  const match={id:'owner-bhwasw22-rank2-completed',matchKey:'owner-bhwasw22-rank2-reference',a:{code:'BH-W',flag:'BH-W',name:'Brisbane Heat Women'},b:{code:'AS-W',flag:'AS-W',name:'Adelaide Strikers Women'},day:'22 Nov',time:'Completed',stage:'Completed'};
  const contest={id:BHWASW22_RANK2.id,match,entries,private_testing:true,finalized_at:'2026-11-22',final_snapshot:{points:[],results:results.map(r=>({...r,payout:0})),referenceResults:results,dreamPlayerIds:[],capturedAt:'2026-11-22'}} as unknown as Contest;
  const own=entries.filter(e=>e.userId===BHWASW22_RANK2.ownerId);
  it('shows T15 User455253RJ WBX0Q at rank 2 for 1175 points and 300000',()=>{
    expect(own[0]).toMatchObject({id:'bhwasw22-owner-rank-2',user:'User455253RJ',code:'WBX0Q',team:'T15'});
    expect(results.find(r=>r.entryId===own[0]?.id)).toMatchObject({rank:2,points:1175,payout:300000});
  });
  it('keeps fourteen 49 wins under the same name and fifteen owner teams',()=>{
    expect(own).toHaveLength(15);
    expect(own.slice(1).map(e=>e.team)).toEqual(Array.from({length:14},(_,i)=>`T${i+1}`));
    for(const e of own.slice(1)){expect(e.user).toBe('User455253RJ');expect(results.find(r=>r.entryId===e.id)?.payout).toBe(49);}
    expect(own.reduce((sum,e)=>sum+(results.find(r=>r.entryId===e.id)?.payout??0),0)).toBe(300686);
    expect(myContestCards([contest],BHWASW22_RANK2.ownerId)[0]).toMatchObject({won:'₹3,00,686',footer:'15 Teams · 1 Contest'});
  });
  it('matches eleven screenshot contributions and Mushangwe C McGrath VC',()=>{
    const e=own[0];if(!e)throw Error('No rank 2');
    const t=bhwasw22Rank2Team(contest.id,e,['BH','AS']);if(!t)throw Error('No team');
    expect(t.entry.captain).toBe('bhwasw22-r2-p6');expect(t.entry.viceCaptain).toBe('bhwasw22-r2-p3');
    const p=t.entry.players.map(p=>contribution(t.entry,p,t.scores)?.effective);
    expect(p).toEqual([50,94,47,264,39,77,278,105,50,74,97]);expect(p.reduce<number>((s,n)=>s+(n??0),0)).toBe(1175);
    expect(t.dreamIds).toHaveLength(10);expect(t.dreamIds).not.toContain('bhwasw22-r2-p4');
  });
  it('retains 300 samples and zero frozen settlement',()=>{
    expect(entries.filter(isWinningReferenceEntry)).toHaveLength(300);expect(joinedContestSize(contest)).toBe(133039);
    expect(contest.final_snapshot?.results.every(r=>r.payout===0)).toBe(true);
  });
  it('selects the new owner view without overwriting first-rank identity',()=>{
    expect(ownerContestVisible(contest,BHWASW22_RANK2.ownerId)).toBe(true);
    expect(ownerContestVisible({id:BHWASW22_OWNER.id,match},BHWASW22_RANK2.ownerId)).toBe(false);
    expect(entries[0]).toMatchObject({user:'JYOTHIY J SOLANKI',code:'0GVXY'});expect(entries[0]?.userId).toBeUndefined();
  });
});