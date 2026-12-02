import { describe, it, expect } from 'vitest';
import { applyReferenceRank, RANK_SWITCH_MATCHES } from './reference-rank-switch';
import { engaus02OwnerEntries, engaus02OwnerResults } from './engaus02-owner-reference';

const cfg = RANK_SWITCH_MATCHES[0]!;
const V = '00000000-0000-4000-8000-000000000001';
describe('screenshot rank switch', () => {
  for (const [rank, user, team, payout] of [[1,'User341686Er','T12',1720928],[2,'User405216','T6',450000],[3,'User530250','T3',185000]] as const) {
    it(`rank ${rank} makes ${user} ${team} the viewer's winning team, others ₹49`, () => {
      const r = applyReferenceRank(engaus02OwnerEntries(), engaus02OwnerResults(), cfg, rank, V);
      const mine = r.entries.filter(e => e.userId === V);
      expect(mine).toHaveLength(12);
      const winner = mine.find(e => e.team === team && e.id.includes('rank'))!;
      expect(winner.user).toBe(user);
      expect(r.referenceResults.find(x => x.entryId === winner.id)?.payout).toBe(payout);
      const others = mine.filter(e => e !== winner);
      expect(others.every(e => e.user === user && r.referenceResults.find(x => x.entryId === e.id)?.payout === 49)).toBe(true);
      expect(new Set(mine.map(e => e.team)).size).toBe(12);
      expect(r.results.every(x => x.payout === 0)).toBe(true);
      expect(r.entries).toHaveLength(engaus02OwnerEntries().length);
    });
  }
});
