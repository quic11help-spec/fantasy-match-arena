import { describe,it,expect } from 'vitest';
import { ENGAUS27_OWNER,ENGAUS27_ROSTER,engaus27OwnerEntries,engaus27OwnerResults,engaus27OwnerTeam } from './engaus27-owner-reference';
import { contribution } from './contest-model';
describe('ENG–AUS 27 Nov owner screenshot',()=>{
 it('keeps winner identity, points and winning',()=>{expect(engaus27OwnerEntries()[0]).toMatchObject({user:'User169530',code:'S2A6E',team:'T7',userId:ENGAUS27_OWNER.ownerId});expect(engaus27OwnerResults()[0]).toEqual({entryId:'engaus27-owner-rank-1',rank:1,points:1102,payout:1264480});});
 it('team adds up to 1,102 with Overton C and Dawson VC',()=>{const e=engaus27OwnerEntries()[0];if(!e)throw Error('x');const t=engaus27OwnerTeam(ENGAUS27_OWNER.id,e,['England','Australia']);if(!t)throw Error('y');expect(ENGAUS27_ROSTER).toHaveLength(11);expect(t.dreamIds).toHaveLength(8);expect(t.entry.players.reduce((s,p)=>s+(contribution(t.entry,p,t.scores)?.effective??0),0)).toBe(1102);});
 it('owner other six teams show 49 each',()=>{const r=engaus27OwnerResults().filter(x=>x.entryId.startsWith('engaus27-owner-t'));expect(r).toHaveLength(6);expect(r.every(x=>x.payout===49)).toBe(true);expect(engaus27OwnerEntries().filter(e=>e.userId===ENGAUS27_OWNER.ownerId)).toHaveLength(7);});
});
