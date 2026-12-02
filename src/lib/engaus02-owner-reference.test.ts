import { describe,it,expect } from 'vitest';
import { ENGAUS02_OWNER,ENGAUS02_ROSTER,engaus02OwnerEntries,engaus02OwnerResults,engaus02OwnerTeam } from './engaus02-owner-reference';
import { contribution } from './contest-model';
describe('ENG–AUS 2 Dec owner screenshot',()=>{
 it('keeps winner identity, points and winning',()=>{expect(engaus02OwnerEntries()[0]).toMatchObject({user:'User341686Er',code:'79WE6',team:'T12',userId:ENGAUS02_OWNER.ownerId});expect(engaus02OwnerResults()[0]).toEqual({entryId:'engaus02-owner-rank-1',rank:1,points:1389,payout:1720928});});
 it('keeps the tied third place from the screenshot',()=>{const r=engaus02OwnerResults();expect(r[2]).toMatchObject({rank:3,points:1365,payout:185000});expect(r[3]).toMatchObject({rank:3,points:1365,payout:185000});expect(r[4]).toMatchObject({rank:5,payout:60000});});
 it('team adds up to 1,389 with Marsh C and Curran VC',()=>{const e=engaus02OwnerEntries()[0];if(!e)throw Error('x');const t=engaus02OwnerTeam(ENGAUS02_OWNER.id,e,['England','Australia']);if(!t)throw Error('y');expect(ENGAUS02_ROSTER).toHaveLength(11);expect(t.dreamIds).toHaveLength(11);expect(t.entry.players.reduce((s,p)=>s+(contribution(t.entry,p,t.scores)?.effective??0),0)).toBe(1389);});
 it('owner other eleven teams show 49 each',()=>{const r=engaus02OwnerResults().filter(x=>x.entryId.startsWith('engaus02-owner-t'));expect(r).toHaveLength(11);expect(r.every(x=>x.payout===49)).toBe(true);expect(engaus02OwnerEntries().filter(e=>e.userId===ENGAUS02_OWNER.ownerId)).toHaveLength(12);});
});
