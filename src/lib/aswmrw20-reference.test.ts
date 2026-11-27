import {describe,it,expect} from 'vitest';
import {ASWMRW20,aswmrw20Entries,aswmrw20Results,aswmrw20FirstTeam,ASWMRW20_TIERS,aswmrw20History} from './aswmrw20-reference';
import {contribution} from './contest-model';
describe('AS-W MR-W supplied first rank',()=>{
  it('7006011521 has T2 rank one and T1 49 without moving the other account',()=>{
    const entries=aswmrw20Entries(true);
    expect(entries.filter(e=>e.userId===ASWMRW20.ownerId).map(e=>[e.team,e.user,e.code])).toEqual([['T2','User674011','RINKU'],['T1','User674011','RINKU']]);
    expect(entries.some(e=>e.userId===ASWMRW20.viewerId)).toBe(false);
    expect(aswmrw20Results(true).find(e=>e.entryId==='aswmrw20-rank-0')).toMatchObject({rank:1,points:1111.5,payout:931712});
    expect(aswmrw20Results(true).find(e=>e.entryId==='aswmrw20-owner-t1')).toEqual({entryId:'aswmrw20-owner-t1',rank:40182,points:905.5,payout:49});
    expect(aswmrw20Results(true).filter(r=>entries.some(e=>e.id===r.entryId&&e.userId===ASWMRW20.ownerId)).reduce((sum,r)=>sum+(r.payout??0),0)).toBe(931761);
    const winner=entries[0];if(!winner)throw Error('Missing winner');
    expect(aswmrw20FirstTeam(ASWMRW20.ownerContestId,winner,['AS-W','MR-W'])?.dreamIds).toHaveLength(11);
    expect(aswmrw20Entries().filter(e=>e.userId===ASWMRW20.viewerId)).toHaveLength(1);
  });
  it('T2 belongs only to the requested account and pays 931712',()=>{
    expect(aswmrw20Entries().filter(e=>e.userId===ASWMRW20.viewerId)).toEqual([expect.objectContaining({user:'User674011',code:'RINKU',team:'T2'})]);
    expect(aswmrw20Results()[0]).toMatchObject({points:1111.5,rank:1,payout:931712});
  });
  it('all eleven points, captain and vice captain match',()=>{
    const e=aswmrw20Entries()[0];if(!e)throw Error('Missing entry');
    const t=aswmrw20FirstTeam(ASWMRW20.id,e,['AS-W','MR-W']);if(!t)throw Error('Missing roster');
    const points=t.entry.players.map(p=>contribution(t.entry,p,t.scores)?.effective);
    expect(points).toEqual([25,241.5,50,27,145,33,121,42,342,33,52]);
    expect(points.reduce<number>((sum,p)=>sum+(p??0),0)).toBe(1111.5);
    expect(t.entry.captain).toBe('aswmrw20-p8');expect(t.entry.viceCaptain).toBe('aswmrw20-p1');expect(t.dreamIds).toHaveLength(11);
  });
  it('preserves supplied tied ranks and contest size',()=>{
    expect(aswmrw20Results().filter(r=>r.rank===7).map(r=>r.payout)).toEqual([9000,9000]);expect(ASWMRW20.spots).toBe(156796);
    expect(ASWMRW20_TIERS.at(-1)).toEqual({from:25207,to:83558,amount:49,wasTo:72806});
  });
  it('adds only fully supplied historical counts and wins',()=>{
    expect(aswmrw20History().slice(0,4).map(m=>[m.day,m.footer,m.won])).toEqual([['11 Nov','2 Teams · 2 Contests','₹54'],['29 Oct','1 Team · 1 Contest',undefined],['27 Oct','1 Team · 1 Contest','₹5'],['25 Oct','2 Teams · 1 Contest',undefined]]);
    expect(aswmrw20History().slice(4).map(m=>[m.day,m.footer?.trim(),m.won])).toEqual([['28 Oct','',undefined],['25 Oct','',undefined]]);
  });
  it('retains the old 110 balance when adding the confirmed winning',()=>{expect(110+ASWMRW20.winning).toBe(931822);});
  it('fills reference rows through 300 without accounts, with display points and ranks',()=>{
    const es=aswmrw20Entries().filter(e=>e.id.startsWith('aswmrw20-reference-'));
    expect(es).toHaveLength(291);expect(es.slice(0,3).map(e=>e.user)).toEqual(['User2348873','user726263','user83736362']);expect(es.every(e=>!e.userId)).toBe(true);
    expect(aswmrw20Results().at(-1)).toEqual({entryId:'aswmrw20-reference-300',points:938.5,rank:300,payout:200});
  });
});