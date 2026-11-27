import {describe,expect,it} from 'vitest';
import {UABUTT18_OWNER,UABUTT18_OWNER_TIERS,uabutt18OwnerTeam} from './uabutt18-owner-reference';
import {resultsFor} from './contest-model';
describe('UTT UAB 18 Nov',()=>{
 it('T4 first prize is 484550.40',()=>{expect(UABUTT18_OWNER_TIERS[0]?.amount).toBe(484550.4);});
 it('three teams get 49 each and reset total is 484697.40',()=>{expect(UABUTT18_OWNER.refund).toBe(49);expect(UABUTT18_OWNER.winning+3*UABUTT18_OWNER.refund).toBe(484697.4);expect(UABUTT18_OWNER.total).toBe(484697.4);});
 it('eleven screenshot players score 925.5, Shadab C and Omarzai VC',()=>{
 const t=uabutt18OwnerTeam(UABUTT18_OWNER.id,{id:'owner-uabutt18-t4',user:'Viru786',code:'',team:'T4',players:[],captain:'',viceCaptain:''},['United Tigers','UAE Bulls']);
 if(!t) throw new Error('Missing roster');expect(t.entry.players.length).toBe(11);expect(resultsFor([t.entry],t.scores)[0]?.points).toBe(925.5);expect(t.entry.players.find(p=>p.id===t.entry.captain)?.name).toBe('S Khan');expect(t.entry.players.find(p=>p.id===t.entry.viceCaptain)?.name).toBe('A Omarzai');
 });
});
