import { describe, it, expect } from 'vitest';
import { SSWPSW21, SSWPSW21_SCORES, SSWPSW21_TIERS, sswpsw21Entries, sswpsw21Results, sswpsw21FirstTeam } from './sswpsw21-live-reference';
import { resultsFor, type Contest, joinedContestSize, shownResults } from './contest-model';
import { liveContestResults, liveDisplayTiers } from './live-results';
import { isWinningReferenceEntry } from './winning-reference-field';
const contest = { id:SSWPSW21.id, private_testing:true, entries:sswpsw21Entries(), final_snapshot:null, finalized_at:null } as Contest;
describe('9516058459 private Completed screenshot', () => {
  it('keeps User922741 (AlZ76) first with the latest screenshot winning', () => {
    expect(contest.entries[0]).toMatchObject({userId:'b27231c0-2d69-489a-8d5a-c07ef36b9782',user:'User922741',code:'AlZ76',team:'T2'});
    expect(liveContestResults(contest, [], []) [0]).toEqual({entryId:'sswpsw21-owner-t2',points:631.5,rank:1,payout:882240});
  });
  it('includes exactly 300 lower reference users with ranks, points and distribution amounts', () => {
    expect(contest.entries.filter(isWinningReferenceEntry)).toHaveLength(300);
    const rows=sswpsw21Results(contest,[]).slice(2);
    expect(rows.at(-1)).toMatchObject({rank:301,points:480.5,payout:60});
    expect(rows.every(r=>typeof r.points==='number' && typeof r.rank==='number' && r.payout===SSWPSW21_TIERS.find(t=> t.from <= (r.rank ?? 0) && t.to >= (r.rank ?? 0))?.amount)).toBe(true);
  });
  it('shows owner T1 with points and rank in the 49 band',()=>expect(shownResults(contest,[])[1]).toMatchObject({points:420.5,rank:47996,payout:49}));
  it('owner T2 screenshot players add up to 631.5 with Kerr C and Perry VC',()=>expect(resultsFor(contest.entries.slice(0,1),SSWPSW21_SCORES)[0]?.points).toBe(631.5));
  it('preserves rank one after completion without changing frozen settlement', () => {
    const rows = sswpsw21Results(contest, []);
    const finished = {...contest, finalized_at:'2026-11-21T07:59:00Z', final_snapshot:{points:[],results:rows.map(r=>({...r,payout:0})),referenceResults:rows,dreamPlayerIds:[],capturedAt:'2026-11-21T07:59:00Z'}};
    expect(shownResults(finished,[])[0]).toMatchObject({rank:1,points:631.5,payout:882240});
    expect(finished.final_snapshot.results.every(r=>r.payout===0)).toBe(true);
    const entry=finished.entries[0];
    if (!entry) throw new Error('Missing owner');
    expect(sswpsw21FirstTeam(finished.id,entry,['Sydney Sixers Women','Perth Scorchers Women'])?.entry.players).toHaveLength(11);
  });
  it('uses the supplied 22–28 rank payout',()=>expect(SSWPSW21_TIERS.find(t=>t.from===22)).toEqual({from:22,to:28,amount:800}));
  it('uses the same distribution and filled spots on every Live surface',()=>{
    expect(liveDisplayTiers(contest,[])).toEqual(SSWPSW21_TIERS);
    expect(joinedContestSize(contest)).toBe(132532);
  });
  it('does not override unrelated/public contest results',()=>{
    const rows=[{entryId:'other',rank:9,points:10,payout:0}];
    expect(sswpsw21Results({...contest,private_testing:false},rows)).toBe(rows);
    expect(sswpsw21Results({...contest,id:'other'},rows)).toBe(rows);
  });
});