import { describe, expect, it } from 'vitest';
import { AFG_REFERENCE, afgReferenceEntries, afgReferenceResults } from './afg-reference';

describe('AFG–ZIM requested private winning', () => {
  const entries = afgReferenceEntries();
  const results = afgReferenceResults();
  it('assigns all three teams to user 36176535', () => {
    expect(AFG_REFERENCE.shortId).toBe(36176535);
    expect(entries.filter(e => e.userId === AFG_REFERENCE.userId).map(e => e.team).sort()).toEqual(['T1', 'T2', 'T3']);
  });
  it('keeps the previous T3 first winning and T1/T2 49 winnings', () => {
    const winnings = entries.filter(e => e.userId === AFG_REFERENCE.userId).map(e => [e.team, results.find(r => r.entryId === e.id)?.payout]);
    expect(winnings).toEqual([['T3', 3493920], ['T2', 49], ['T1', 49]]);
    expect(AFG_REFERENCE.winning).toBe(3494018);
  });
  it('does not invent an AFG–ZIM score or player roster', () => {
    expect('score' in AFG_REFERENCE.match).toBe(false);
    expect(entries.every(e => e.players.length === 0)).toBe(true);
  });
});