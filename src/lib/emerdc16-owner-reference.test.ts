import { fillTierGaps } from './fill-tier-gaps';
import {describe,it,expect} from 'vitest';
import {EMERDC16_OWNER,EMERDC16_OWNER_TIERS,emerdc16OwnerEntries,emerdc16OwnerResults,emerdc16OwnerTeam} from './emerdc16-owner-reference';
import {contribution} from './contest-model';
import {ownerReferenceTiers,ownerHomeMatches,OWNER_RANK_REFERENCE} from './owner-rank-reference';
describe('EME RDC owner T1 rank one',()=>{
  const entries=emerdc16OwnerEntries('owner');
  it('T1 is rank one at 802 with ₹416800',()=>expect(emerdc16OwnerResults().find(r=>r.entryId==='owner-emerdc16-rank-0')).toMatchObject({rank:1,points:802,payout:416800}));
  it('owner has only the winning team; wallet equals the new winning, old match ₹60',()=>{
    expect(entries.filter(e=>e.userId==='owner')).toHaveLength(1);
    expect(EMERDC16_OWNER.total).toBe(416800);
    expect(EMERDC16_OWNER.oldWinning).toBe(60);
  });
  it('keeps screenshot roster, Hetmyer C, Pooran VC and 802 total',()=>{
    const team=emerdc16OwnerTeam(EMERDC16_OWNER.id,entries[0]!,['EME','RDC']);
    if(!team) throw Error('missing team');
    expect(team.entry.players.map(p=>p.name)).toEqual(['N Pooran','S Hetmyer','R Powell','B King','S Rutherford','M Waseem','C Green','K Mayers','N Shah','T Boult','H Razzaq']);
    expect(team.entry.players.reduce((s,p)=>s+(contribution(team.entry,p,team.scores)?.effective??0),0)).toBe(802);
    expect(team.dreamIds).toHaveLength(9);
  });
  it('registers Home card and ladder',()=>{
    const match={a:{code:'EME'},b:{code:'RDC'},day:'16 Nov',time:'Completed',start:1794848400000};
    expect(ownerHomeMatches([match],OWNER_RANK_REFERENCE.ownerId)).toEqual([match]);
    expect(ownerReferenceTiers({id:EMERDC16_OWNER.id,private_testing:true})).toEqual(fillTierGaps(EMERDC16_OWNER_TIERS));
  });
});
