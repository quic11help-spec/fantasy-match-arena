import {describe,it,expect} from 'vitest';
import {SLINDA27_BALANCE,SLINDA27_OWNER,SLINDA27_ROSTER,slinda27Entries,slinda27Results,slinda27Team,SLINDA27_TIERS} from './slinda27-owner-reference';
import {contribution} from './contest-model';
describe('SL-A IND-A owner screenshot',()=>{
 it('keeps T2 rank one at 1541 and 950472',()=>{expect(slinda27Entries()[0]).toMatchObject({user:'User962110',team:'T2',userId:SLINDA27_OWNER.ownerId});expect(slinda27Results()[0]).toEqual({entryId:'slinda27-rank-1',points:1541,rank:1,payout:950472});});
 it('keeps owner T1 at 49',()=>expect(slinda27Results().find(r=>r.entryId==='slinda27-owner-t1')?.payout).toBe(49));
 it('uses confirmed total balance 950570',()=>expect(SLINDA27_BALANCE).toBe(950570));
 it('matches eleven player points and C VC',()=>{const e=slinda27Entries()[0];if(!e)throw Error('missing');const t=slinda27Team(SLINDA27_OWNER.id,e,['Sri Lanka A','India A']);if(!t)throw Error('missing');expect(SLINDA27_ROSTER.map(r=>r[3])).toEqual([98,88,83,83,69,318,148,148,45,414,47]);expect(t.entry.captain).toBe('slinda27-p9');expect(t.entry.viceCaptain).toBe('slinda27-p5');expect(t.entry.players.reduce((n,p)=>n+(contribution(t.entry,p,t.scores)?.effective??0),0)).toBe(1541);});
 it('keeps supplied full spots and refund range',()=>{expect(SLINDA27_OWNER.spots).toBe(139663);expect(SLINDA27_TIERS.at(-1)).toEqual({from:13701,to:80398,amount:49,wasTo:39553});});
});
