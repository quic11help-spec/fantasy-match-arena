import { describe,it,expect } from 'vitest';
import { ADKRDV02_OWNER,ADKRDV02_ROSTERS,adkrdv02OwnerEntries,adkrdv02OwnerResults,adkrdv02OwnerTeam } from './adkrdv02-owner-reference';
import { applyReferenceRank, rankSwitchMatch } from './reference-rank-switch';
import { contribution } from './contest-model';
const V='00000000-0000-4000-8000-000000000002';
describe('ADKR–DV 2 Dec owner screenshot',()=>{
 it('keeps winner identity, points and winning',()=>{expect(adkrdv02OwnerEntries()[0]).toMatchObject({user:'BOSS 11',code:'QSGU9',team:'T18',userId:ADKRDV02_OWNER.ownerId});expect(adkrdv02OwnerResults()[0]).toEqual({entryId:'adkrdv02-owner-rank-1',rank:1,points:1005.5,payout:192320});});
 for(const [rank,total,c,vc] of [[1,1005.5,'F Allen','S Narine'],[2,1005,'F Allen','B Azam'],[3,996,'S Narine','B Azam']] as const){
  it(`rank ${rank} team adds up to ${total} with ${c} C and ${vc} VC`,()=>{
   const e=adkrdv02OwnerEntries()[rank-1]!;const t=adkrdv02OwnerTeam(ADKRDV02_OWNER.id,e,['Abu Dhabi Knight Riders','Desert Vipers'])!;
   expect(t.entry.players).toHaveLength(11);
   expect(t.entry.players.find(p=>p.id===t.entry.captain)?.name).toBe(c);
   expect(t.entry.players.find(p=>p.id===t.entry.viceCaptain)?.name).toBe(vc);
   expect(t.entry.players.reduce((s,p)=>s+(contribution(t.entry,p,t.scores)?.effective??0),0)).toBe(total);
   expect(ADKRDV02_ROSTERS[rank].roster).toHaveLength(11);
  });
 }
 it('base: owner T18 wins, other 17 teams show 49',()=>{const mine=adkrdv02OwnerEntries().filter(e=>e.userId===ADKRDV02_OWNER.ownerId);expect(mine).toHaveLength(18);expect(adkrdv02OwnerResults().filter(x=>x.entryId.startsWith('adkrdv02-owner-t')).every(x=>x.payout===49)).toBe(true);});
 it('rank switch gives T1 winners exactly one team',()=>{const cfg=rankSwitchMatch(ADKRDV02_OWNER.id)!;for(const rank of [2,3] as const){const r=applyReferenceRank(adkrdv02OwnerEntries(),adkrdv02OwnerResults(),cfg,rank,V);expect(r.entries.filter(e=>e.userId===V)).toHaveLength(1);}});
});
