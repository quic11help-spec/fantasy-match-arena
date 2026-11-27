import { fillTierGaps } from './fill-tier-gaps';
import { describe, expect, it } from 'vitest';
import { SSWPSW21_OWNER, SSWPSW21_OWNER_TIERS, sswpsw21OwnerEntries, sswpsw21OwnerResults, sswpsw21OwnerTeam } from './sswpsw21-owner-reference';
import { joinedContestSize, resultsFor, type Contest } from './contest-model';
import { completedReferenceTeam } from './completed-reference-team';
import { ownerContestVisible, ownerHomeMatches, ownerReferenceTiers } from './owner-rank-reference';
import { SSWPSW21 } from './sswpsw21-live-reference';

describe('owner next SS-W PS-W completed screenshot', () => {
  it('puts supplied User578512 1KGRT T7 at first rank, 1059.5 points and 882240', () => {
    const entry=sswpsw21OwnerEntries()[0];
    expect(entry).toMatchObject({user:'User578512',code:'1KGRT',team:'T7',userId:SSWPSW21_OWNER.ownerId});
    expect(sswpsw21OwnerResults()[0]).toEqual({entryId:'sswpsw21-owner-rank-1',points:1059.5,rank:1,payout:882240});
  });
  it('keeps seven owner entries with T1–T6 each winning 49, totaling 294', () => {
    const own=sswpsw21OwnerEntries().filter(e=>e.userId===SSWPSW21_OWNER.ownerId);
    expect(own.map(e=>e.team)).toEqual(['T7','T1','T2','T3','T4','T5','T6']);
    expect(own.every(e=>e.user==='User578512' && e.code==='1KGRT')).toBe(true);
    expect(sswpsw21OwnerResults().find(r=>r.entryId==='sswpsw21-owner-refund-t1')).toEqual({entryId:'sswpsw21-owner-refund-t1',points:687.5,rank:47996,payout:49});
    const refunds=sswpsw21OwnerResults().filter(r=>r.entryId.includes('-refund-t'));
    expect(refunds.map(r=>r.payout)).toEqual([49,49,49,49,49,49]);
    expect(refunds.reduce((sum,r)=>sum+(r.payout??0),0)).toBe(294);
    expect(refunds.map(r=>r.rank)).toEqual([47996,47997,47998,47999,48000,48001]);
    expect(refunds.map(r=>r.points)).toEqual([687.5,687,686.5,686,685.5,685]);
  });
  it('adds 300 lower reference entries with descending points and tier prizes', () => {
    const rows=sswpsw21OwnerResults().filter(r=>r.entryId.includes('-reference-'));
    expect(rows).toHaveLength(300);
    expect(rows[0]).toMatchObject({rank:6,points:1036});
    expect(rows.at(-1)).toMatchObject({rank:305,points:886.5,payout:60});
  });
  it('uses 132532 spots and the first prize and lower 49 band', () => {
    expect(joinedContestSize({id:SSWPSW21_OWNER.id,private_testing:true} as Contest)).toBe(132532);
    expect(ownerReferenceTiers({id:SSWPSW21_OWNER.id,private_testing:true})).toEqual(fillTierGaps(SSWPSW21_OWNER_TIERS));
    expect(SSWPSW21_OWNER_TIERS.at(-1)).toEqual({from:18002,to:75041,amount:49});
  });
  it('scores all eleven players with Gardner C and Kerr VC at 1059.5', () => {
    const entry=sswpsw21OwnerEntries()[0];
    if(!entry) throw new Error('Missing winner');
    const contest={id:SSWPSW21_OWNER.id,private_testing:true,final_snapshot:{},match:{a:{name:'SS-W'},b:{name:'PS-W'}}} as Contest;
    const ref=completedReferenceTeam(contest,entry);
    if(!ref) throw new Error('Missing registered team');
    expect(ref.entry.players).toHaveLength(11);
    expect(resultsFor([ref.entry],ref.scores)[0]?.points).toBe(1059.5);
    expect(ref.entry.players.find(p=>p.id===ref.entry.captain)?.name).toBe('A Gardner');
    expect(ref.entry.players.find(p=>p.id===ref.entry.viceCaptain)?.name).toBe('A Kerr');
    expect(ref.dreamIds).toHaveLength(11);
    expect(sswpsw21OwnerTeam(SSWPSW21.id,entry,['SS-W','PS-W'])).toBeNull();
  });
  it('selects owner copy without replacing 9516058459 copy', () => {
    const match={a:{code:'SS-W'},b:{code:'PS-W'},day:'21 Nov',time:'Completed',stage:'Completed'};
    expect(ownerContestVisible({id:SSWPSW21_OWNER.id,match},SSWPSW21_OWNER.ownerId)).toBe(true);
    expect(ownerContestVisible({id:SSWPSW21.id,match},SSWPSW21_OWNER.ownerId)).toBe(false);
    expect(ownerContestVisible({id:SSWPSW21.id,match},SSWPSW21.viewerId)).toBe(true);
    expect(ownerHomeMatches([match],SSWPSW21_OWNER.ownerId)).toHaveLength(1);
  });
});