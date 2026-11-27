import { fillTierGaps } from './fill-tier-gaps';
import {describe,it,expect} from 'vitest';
import {RDCABA15_OWNER,RDCABA15_EXTRAS,RDCABA15_OWNER_TIERS,rdcaba15OwnerEntries,rdcaba15OwnerResults,rdcaba15OwnerTeam} from './rdcaba15-owner-reference';
import {contribution} from './contest-model';
import {ownerReferenceTiers,ownerHomeMatches,OWNER_RANK_REFERENCE} from './owner-rank-reference';
describe('RDC ABA owner T11 correction',()=>{
  const entries=rdcaba15OwnerEntries('owner');
  it('T11 shares rank one at 915.5 with exact screenshot winning 123268',()=>expect(rdcaba15OwnerResults().find(r=>r.entryId==='owner-rdcaba15-rank-1')).toMatchObject({rank:1,points:915.5,payout:123268}));
  it('has ten locked ₹49 extras and eleven owned teams',()=>{
    expect(entries.filter(e=>e.userId==='owner')).toHaveLength(11);
    expect(RDCABA15_EXTRAS).toHaveLength(10);
    for(const e of entries.filter(e=>e.userId==='owner'&&e.team!=='T11')){
      expect(e.players).toEqual([]);
      expect(rdcaba15OwnerTeam(RDCABA15_OWNER.id,e,['RDC','ABA'])).toBeNull();
      const result=rdcaba15OwnerResults().find(r=>r.entryId===e.id);
      expect(result?.payout).toBe(49);
      expect(result?.rank).toBeGreaterThanOrEqual(3631);
      expect(result?.rank).toBeLessThanOrEqual(17086);
    }
  });
  it('clears old winning to zero and replaces wallet with only 123758',()=>{
    expect(RDCABA15_OWNER.oldWinning).toBe(0);
    expect(RDCABA15_OWNER.total).toBe(123268+10*49);
  });
  it('preserves eleven screenshot players, Pooran C, Walter VC and 915.5 total',()=>{
    const winner=entries.find(e=>e.team==='T11');
    if(!winner) throw Error('missing winner');
    const team=rdcaba15OwnerTeam(RDCABA15_OWNER.id,winner,['RDC','ABA']);
    if(!team) throw Error('missing team');
    expect(team.entry.players.map(p=>p.name)).toEqual(['N Pooran','S Rutherford','P Walter','G Naib','A Russell','L Livingstone','K Paul','C Jordan','R Gleeson','M Arfan','A Joseph']);
    expect(team.entry.players.reduce((sum,p)=>sum+(contribution(team.entry,p,team.scores)?.effective??0),0)).toBe(915.5);
    expect(team.entry.captain).toBe(team.entry.players[0]?.id);
    expect(team.entry.viceCaptain).toBe(team.entry.players[2]?.id);
  });
  it('registers owner Home and screenshot ladder',()=>{
    const match={a:{code:'RDC'},b:{code:'ABA'},day:'15 Nov',time:'Completed',start:1794742200000};
    expect(ownerHomeMatches([match],OWNER_RANK_REFERENCE.ownerId)).toEqual([match]);
    expect(ownerReferenceTiers({id:RDCABA15_OWNER.id,private_testing:true})).toEqual(fillTierGaps(RDCABA15_OWNER_TIERS));
  });
});