import { fillTierGaps } from './fill-tier-gaps';
import { describe, expect, it } from 'vitest';
import { HBWPSW19_OWNER, HBWPSW19_OWNER_TIERS, hbwpsw19Entries, hbwpsw19Results, hbwpsw19OwnerTeam } from './hbwpsw19-owner-reference';
import { joinedContestSize, resultsFor, contribution, type Contest } from './contest-model';
import { ownerReferenceTiers, ownerContestVisible, ownerHomeMatches } from './owner-rank-reference';

describe('HB-W PS-W 19 November owner screenshot', () => {
  it('keeps rank one winning at 861408', () => {
    expect(hbwpsw19Results(13).find(r => r.rank === 1)?.payout).toBe(861408);
  });
  it('has fourteen other teams winning 49 each, fifteen total and 862094 combined', () => {
    const mine=hbwpsw19Entries(14).filter(e=>e.userId===HBWPSW19_OWNER.ownerId);
    const results=hbwpsw19Results(14);
    expect(mine).toHaveLength(15);
    expect(results.filter(r=>r.payout===49)).toHaveLength(14);
    expect(mine.every(e=>e.user===mine[0]?.user && e.code===mine[0]?.code)).toBe(true);
    expect(mine.reduce((s,e)=>s+(results.find(r=>r.entryId===e.id)?.payout??0),0)).toBe(862094);
  });
  it('preserves other screenshot ranks and winnings', () => {
    expect(hbwpsw19Results(13).slice(1,4).map(r=>[r.rank,r.points,r.payout])).toEqual([[2,1240,180000],[3,1236,90000],[4,1235,45000]]);
  });
  it('uses the screenshot prize bands and 130540 field size', () => {
    expect(ownerReferenceTiers({id:HBWPSW19_OWNER.id,private_testing:true})).toEqual(fillTierGaps(HBWPSW19_OWNER_TIERS));
    expect(HBWPSW19_OWNER_TIERS.at(-1)).toEqual({from:14401,to:74368,amount:49,wasTo:41600});
    expect(joinedContestSize({id:HBWPSW19_OWNER.id,private_testing:true} as Contest)).toBe(130540);
  });
  it('scores the supplied eleven players at 1245.5 with Carey C and Ainsworth VC', () => {
    const entry=hbwpsw19Entries(13)[0];
    if(!entry) throw new Error('Missing rank one');
    const ref=hbwpsw19OwnerTeam(HBWPSW19_OWNER.id,entry,['Hobart Hurricanes Women','Perth Scorchers Women']);
    if(!ref) throw new Error('Missing reference team');
    expect(resultsFor([ref.entry],ref.scores)[0]?.points).toBe(1245.5);
    expect(ref.entry.players.find(p=>p.id===ref.entry.captain)?.name).toBe('N Carey');
    expect(ref.entry.players.find(p=>p.id===ref.entry.viceCaptain)?.name).toBe('C Ainsworth');
  });
  it('preserves each supplied player contribution and exactly nine DT selections', () => {
    const entry=hbwpsw19Entries(14)[0];
    if(!entry) throw new Error('Missing rank one');
    const ref=hbwpsw19OwnerTeam(HBWPSW19_OWNER.id,entry,['Hobart Hurricanes Women','Perth Scorchers Women']);
    if(!ref) throw new Error('Missing reference team');
    expect(ref.entry.players.map(p=>[p.name,contribution(ref.entry,p,ref.scores)?.effective])).toEqual([
      ['L Lee',36],['M Green',99],['H Graham',52],['S Devine',65],['C Henry',28],['N Carey',346],
      ['L Mills',87],['M Strano',83],['A King',98],['C Ainsworth',262.5],['L Smith',89],
    ]);
    expect(ref.entry.players.filter(p=>ref.dreamIds.includes(p.id)).map(p=>p.name)).toEqual([
      'L Lee','M Green','S Devine','N Carey','L Mills','M Strano','A King','C Ainsworth','L Smith',
    ]);
  });
  it('shows the selected completed fixture to the owner without hiding other users matches',()=>{
    const match={a:{code:'HB-W'},b:{code:'PS-W'},day:'19 Nov',time:'Completed',start:1795075800000};
    expect(ownerContestVisible({id:'other',match},HBWPSW19_OWNER.ownerId)).toBe(false);
    expect(ownerContestVisible({id:'other',match},'other-user')).toBe(true);
    expect(ownerHomeMatches([match],HBWPSW19_OWNER.ownerId)).toHaveLength(1);
  });
});