import { describe,it,expect } from 'vitest';
import {STWMSW16,stwmsw16Entries,stwmsw16Results,stwmsw16Team} from './stwmsw16-reference';
import {contribution} from './contest-model';
describe('16 November account screenshot correction',()=>{
  it('assigns the requested account first rank and exact winning',()=>{
    expect(stwmsw16Entries()[0]?.userId).toBe('322d9bf0-a1f0-4892-ad8c-19f5e91dc706');
    expect(stwmsw16Results()[0]).toMatchObject({rank:1,payout:1107328,points:1273});
  });
  it('preserves the eleven screenshot contributions and captain multipliers',()=>{
    const entry=stwmsw16Entries()[0]; if(!entry) throw new Error('Missing entry');
    const team=stwmsw16Team(STWMSW16.id,entry,['Sydney Thunder Women','Melbourne Stars Women']);
    if(!team) throw new Error('Missing team');
    expect(team.entry.players.map(p=>contribution(team.entry,p,team.scores)?.effective)).toEqual([49,75,57,55,108,151,83,93,118,80,404]);
  });
});