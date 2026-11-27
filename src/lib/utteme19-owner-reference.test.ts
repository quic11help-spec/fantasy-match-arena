import { describe, expect, it } from 'vitest';
import { UTTEME19_OWNER, UTTEME19_TIERS, utteme19Entries, utteme19Results, utteme19OwnerTeam } from './utteme19-owner-reference';
import { contribution } from './contest-model';

describe('UTT EME uploaded winning reference',()=>{
  it('keeps rank one at ₹354080 and Tamil90 T2',()=>{
    expect(utteme19Entries(1)[0]).toMatchObject({user:'Tamil90',code:'ZKYUY',team:'T2'});
    expect(utteme19Results(1)[0]).toMatchObject({points:995,rank:1,payout:354080});
  });
  it('keeps T1 ₹49 and its roster unknown',()=>{
    expect(utteme19Entries(1).at(-1)).toMatchObject({team:'T1',user:'Tamil90',players:[]});
    expect(utteme19Results(1).at(-1)?.payout).toBe(49);
  });
  it('matches all eleven contributions, captain and vice captain',()=>{
    const entry=utteme19Entries(1)[0];
    if(!entry) throw new Error('Missing rank one');
    const ref=utteme19OwnerTeam(UTTEME19_OWNER.id,entry,['United Tigers','Emirates Eagles']);
    if(!ref) throw new Error('Missing screenshot team');
    expect(ref.entry.players.map(p=>[p.name,contribution(ref.entry,p,ref.scores)?.effective])).toEqual([
      ['J Clarke',34],['S Hetmyer',432],['A Hales',7],['F Zaman',91],['F Ashraf',57],
      ['D Wiese',210],['T Mills',45],['T Boult',37],['H Razzaq',37],['A Majid',37],['S Khan',8],
    ]);
    expect(ref.entry.captain).toBe('utteme19-p1');
    expect(ref.entry.viceCaptain).toBe('utteme19-p5');
    expect(ref.entry.players.reduce((sum,p)=>sum+(contribution(ref.entry,p,ref.scores)?.effective??0),0)).toBe(995);
    expect(ref.dreamIds).toHaveLength(9);
  });
  it('preserves expanded ₹49 band and field size',()=>{
    expect(UTTEME19_OWNER.spots).toBe(61747);
    expect(UTTEME19_TIERS.at(-1)).toEqual({from:9003,to:33682,amount:49,wasTo:26002});
  });
  it('preserves rank two T3 identity and ₹130000 winning',()=>{
    expect(utteme19Entries(1)[1]).toMatchObject({user:'User582701iK',code:'FGQY0',team:'T3'});
    expect(utteme19Results(1)[1]).toMatchObject({rank:2,points:983,payout:130000});
  });
  it('uses T3 real winning and T1/T2 ₹49 each for the selected owner',()=>{
    const entries=utteme19Entries(2,2),results=utteme19Results(2);
    const own=entries.filter(e=>e.userId===UTTEME19_OWNER.ownerId);
    expect(own.map(e=>[e.team,e.user,e.code])).toEqual([
      ['T3','User582701iK','FGQY0'],['T1','User582701iK','FGQY0'],['T2','User582701iK','FGQY0'],
    ]);
    expect(results.filter(r=>own.some(e=>e.id===r.entryId)).reduce((s,r)=>s+(r.payout??0),0)).toBe(130098);
  });
  it('matches rank two contributions, C/VC and eight DT players',()=>{
    const entry=utteme19Entries(1)[1];
    if(!entry) throw new Error('Missing rank two');
    const ref=utteme19OwnerTeam(UTTEME19_OWNER.id,entry,['United Tigers','Emirates Eagles']);
    if(!ref) throw new Error('Missing rank two roster');
    expect(ref.entry.players.map(p=>[p.name,contribution(ref.entry,p,ref.scores)?.effective])).toEqual([
      ['J Clarke',34],['K Perera',12],['S Hetmyer',432],['F Zaman',91],['F Ashraf',57],
      ['C Green',14],['I Ahmed',14],['D Wiese',210],['T Boult',37],['T Mills',45],['A Majid',37],
    ]);
    expect(ref.entry.captain).toBe('utteme19-r2-p2');
    expect(ref.entry.viceCaptain).toBe('utteme19-r2-p7');
    expect(ref.entry.players.reduce((sum,p)=>sum+(contribution(ref.entry,p,ref.scores)?.effective??0),0)).toBe(983);
    expect(ref.dreamIds).toEqual([0,2,3,4,7,8,9,10].map(i=>`utteme19-r2-p${i}`));
  });
});