import { describe, it, expect } from 'vitest';
import { applyReferenceRank, oldWinOverrides, referenceRankPrefix, referenceRanksAvailable } from './reference-rank-switch';
import { engaus02OwnerEntries, engaus02OwnerResults } from './engaus02-owner-reference';

const V = '00000000-0000-4000-8000-000000000001';

describe('screenshot rank switch', () => {
  for (const [rank, user, team, payout] of [[1,'User341686Er','T12',1720928],[2,'User405216','T6',450000],[3,'User530250','T3',185000]] as const) {
    it(`rank ${rank} makes ${user} ${team} the viewer's winning team, others ₹49`, () => {
      const r = applyReferenceRank(engaus02OwnerEntries(), engaus02OwnerResults(), { rank, viewerId: V });
      const mine = r.entries.filter(e => e.userId === V);
      const n = Number(team.slice(1));
      expect(mine).toHaveLength(n);
      const winner = mine.find(e => e.team === team && e.id.includes('rank'))!;
      expect(winner.user).toBe(user);
      expect(r.referenceResults.find(x => x.entryId === winner.id)?.payout).toBe(payout);
      const others = mine.filter(e => e !== winner);
      expect(others.every(e => e.user === user && r.referenceResults.find(x => x.entryId === e.id)?.payout === 49)).toBe(true);
      expect(new Set(mine.map(e => e.team)).size).toBe(n);
      expect(r.results.every(x => x.payout === 0)).toBe(true);
    });
  }
});

// An older screenshot fixture: podium rows are `x-rank-N`, the number's ₹49 rows are `x-refund-N`.
const OWNER = '00000000-0000-4000-8000-000000000009';
const team = (n: number) => ({ id: `x-refund-${n}`, user: 'Boss', code: 'B11', team: `T${n}`, userId: OWNER, players: [], captain: '', viceCaptain: '' });
const oldEntries = () => [
  { id: 'x-rank-1', user: 'Boss', code: 'B11', team: 'T15', userId: OWNER, players: [], captain: '', viceCaptain: '' },
  { id: 'x-rank-2', user: 'Two', code: 'T22', team: 'T2', players: [], captain: '', viceCaptain: '' },
  { id: 'x-rank-3', user: 'Three', code: 'T33', team: 'T12', players: [], captain: '', viceCaptain: '' },
  ...Array.from({ length: 14 }, (_, i) => team(i + 1)),
  { id: 'x-field-1', user: 'Other', code: '', team: 'T77', players: [], captain: '', viceCaptain: '' },
] as any[];
const oldResults = () => [
  { entryId: 'x-rank-1', points: 900, rank: 1, payout: 861408 },
  { entryId: 'x-rank-2', points: 800, rank: 2, payout: 180000 },
  { entryId: 'x-rank-3', points: 700, rank: 3, payout: 90000 },
  ...Array.from({ length: 14 }, (_, i) => ({ entryId: `x-refund-${i + 1}`, points: null, rank: 20000 + i, payout: 49 })),
  { entryId: 'x-field-1', points: 100, rank: 900, payout: 0 },
] as any[];

describe('rank switch on an older screenshot match', () => {
  it('lists the ranks it really has', () => expect(referenceRanksAvailable(oldResults())).toEqual([1, 2, 3]));
  it('rank 1 (T15) keeps the winner and 14 ₹49 teams', () => {
    const r = applyReferenceRank(oldEntries(), oldResults(), { rank: 1, viewerId: OWNER });
    const mine = r.entries.filter(e => e.userId === OWNER);
    expect(mine).toHaveLength(15);
    expect(r.referenceResults.find(x => x.entryId === 'x-rank-1')?.payout).toBe(861408);
    expect(mine.filter(e => e.id.startsWith('x-refund')).every(e => r.referenceResults.find(x => x.entryId === e.id)?.payout === 49)).toBe(true);
    expect(r.entries.some(e => e.id === 'x-field-1')).toBe(true);
    expect(r.results.every(x => x.payout === 0)).toBe(true);
  });
  it('rank 2 (T2) leaves exactly two teams: the winner plus one ₹49 team', () => {
    const r = applyReferenceRank(oldEntries(), oldResults(), { rank: 2, viewerId: OWNER });
    const mine = r.entries.filter(e => e.userId === OWNER);
    expect(mine).toHaveLength(2);
    expect(new Set(mine.map(e => e.team))).toEqual(new Set(['T2', 'T1']));
    expect(r.referenceResults.find(x => x.entryId === 'x-rank-2')?.payout).toBe(180000);
    expect(r.referenceResults.find(x => x.entryId === 'x-refund-1')?.payout).toBe(49);
    expect(r.entries.some(e => e.id === 'x-refund-14')).toBe(false);
  });
  it('rank 3 (T12) leaves exactly twelve teams', () => {
    const r = applyReferenceRank(oldEntries(), oldResults(), { rank: 3, viewerId: OWNER });
    expect(r.entries.filter(e => e.userId === OWNER)).toHaveLength(12);
    expect(r.entries.some(e => e.id === 'x-refund-13')).toBe(false);
  });
  it('a team that already shows ₹60 keeps it', () => {
    const results = oldResults().map(x => x.entryId === 'x-refund-1' ? { ...x, payout: 60 } : x);
    const r = applyReferenceRank(oldEntries(), results, { rank: 2, viewerId: OWNER });
    expect(r.referenceResults.find(x => x.entryId === 'x-refund-1')?.payout).toBe(60);
  });
  it('a rank the match does not have is refused', () => {
    const entries = [{ id: 'x-rank-1', user: 'Boss', code: 'B11', team: 'T1', userId: OWNER, players: [], captain: '', viceCaptain: '' }] as any[];
    const results = [{ entryId: 'x-rank-1', points: 900, rank: 1, payout: 100 }] as any[];
    expect(() => applyReferenceRank(entries, results, { rank: 3, viewerId: OWNER })).toThrow('Rank 3 is not available');
  });
  it('applying the same rank twice keeps the same teams', () => {
    const once = applyReferenceRank(oldEntries(), oldResults(), { rank: 2, viewerId: OWNER });
    const twice = applyReferenceRank(once.entries, once.referenceResults, { rank: 2, viewerId: OWNER });
    expect(twice.entries.filter(e => e.userId === OWNER).map(e => e.team).sort()).toEqual(['T1', 'T2']);
    expect(twice.referenceResults.find(x => x.entryId === 'x-refund-1')?.payout).toBe(49);
  });
  it('a winning row that looks like a ₹49 row is never dropped', () => {
    const entries = [
      { id: 'p-owner-t2', user: 'Boss', code: 'B11', team: 'T2', userId: OWNER, players: [], captain: '', viceCaptain: '' },
      { id: 'p-owner-rank-2', user: 'Two', code: 'T22', team: 'T5', players: [], captain: '', viceCaptain: '' },
      { id: 'p-owner-t1', user: 'Boss', code: 'B11', team: 'T1', userId: OWNER, players: [], captain: '', viceCaptain: '' },
    ] as any[];
    const results = [
      { entryId: 'p-owner-t2', points: 900, rank: 1, payout: 5000 },
      { entryId: 'p-owner-rank-2', points: 800, rank: 2, payout: 3000 },
      { entryId: 'p-owner-t1', points: null, rank: null, payout: 49 },
    ] as any[];
    const r = applyReferenceRank(entries, results, { rank: 1, viewerId: OWNER });
    expect(r.entries.filter(e => e.id === 'p-owner-t2')).toHaveLength(1);
    expect(r.entries.filter(e => e.userId === OWNER).map(e => e.team)).toEqual(['T2', 'T1']);
    expect(r.referenceResults.find(x => x.entryId === 'p-owner-t2')?.payout).toBe(5000);
  });
});

describe('screenshot row prefixes', () => {
  for (const [id, prefix] of [
    ['engaus02-owner-rank-1', 'engaus02-owner'],
    ['hbwpsw19-rank-2', 'hbwpsw19'],
    ['uabutt18-rank3', 'uabutt18'],
    ['owner-uabrdc17-rank-0', 'owner-uabrdc17'],
    ['sswpsw21-owner-t2', 'sswpsw21-owner'],
  ] as const) it(`${id} → ${prefix}`, () => expect(referenceRankPrefix(id)).toBe(prefix));
});

import { oldWinOverrides as oldWin } from './reference-rank-switch';
describe('old match winning', () => {
  const entries = [{ id: 'w', userId: 'v' }, { id: 'r', userId: 'v' }, { id: 'x' }] as any;
  const results = [{ entryId: 'w', payout: 192320 }, { entryId: 'r', payout: 49 }, { entryId: 'x', payout: 5000 }] as any;
  it('winning team becomes ₹49, ₹49 teams stay', () => expect(oldWin(entries, results, 'v', 49)).toEqual({ w: 49 }));
  it('winning team becomes ₹60', () => expect(oldWin(entries, results, 'v', 60)).toEqual({ w: 60 }));
  it('the shared helper agrees', () => expect(oldWinOverrides(entries, results, 'v', 60)).toEqual({ w: 60 }));
});
