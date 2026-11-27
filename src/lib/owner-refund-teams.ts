/** Owner's non-winning screenshot teams: each always shows the fixed ₹49 refund, display-only (never wallet settlement). */
export const OWNER_REFUND_AMOUNT = 49;
function seedOf(s: string) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
/** Every team number 1..total except the winner, in a stable mixed order (not 1,2,3…) seeded by the fixture prefix. */
export function ownerRefundTeams(prefix: string, total: number, winnerTeam: number) {
  const teams = Array.from({ length: total }, (_, i) => i + 1).filter(n => n !== winnerTeam);
  let s = seedOf(prefix) || 1;
  for (let i = teams.length - 1; i > 0; i--) { s = Math.imul(s ^ (s >>> 15), 2246822507) >>> 0; const j = s % (i + 1); [teams[i], teams[j]] = [teams[j]!, teams[i]!]; }
  return teams.map(n => ({ id: `${prefix}-owner-t${n}`, team: `T${n}`, payout: OWNER_REFUND_AMOUNT }));
}
