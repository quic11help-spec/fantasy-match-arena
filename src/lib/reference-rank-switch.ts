import type { ContestEntry, ContestResult } from './contest-model';
import { ownerRefundTeams } from './owner-refund-teams';
import { ENGAUS02_OWNER } from './engaus02-owner-reference';
import { ADKRDV02_OWNER } from './adkrdv02-owner-reference';

/**
 * Admin rank switch for screenshot reference matches (display-only).
 * The chosen screenshot rank (1/2/3) becomes the viewer's winning team; every other team of
 * that viewer shows ₹49. Frozen settlement payouts stay zero and wallets are never touched.
 */
export type RankSwitchMatch = { baseId: string; label: string; prefix: string; totalTeams: number };
export const RANK_SWITCH_MATCHES: RankSwitchMatch[] = [
  { baseId: ENGAUS02_OWNER.id, label: 'ENG vs AUS · 2 Dec', prefix: 'engaus02', totalTeams: 12 },
  { baseId: ADKRDV02_OWNER.id, label: 'ADKR vs DV · 2 Dec', prefix: 'adkrdv02', totalTeams: 18 },
];
export const rankSwitchMatch = (baseId: string) => RANK_SWITCH_MATCHES.find(m => m.baseId === baseId) ?? null;


export function applyReferenceRank(
  entries: ContestEntry[], results: ContestResult[], cfg: RankSwitchMatch, rank: 1 | 2 | 3, viewerId: string,
) {
  const isPodium = (id: string) => id.startsWith(`${cfg.prefix}-owner-rank-`);
  const isExtra = (id: string) => id.startsWith(`${cfg.prefix}-owner-t`);
  const chosenResult = results.find(r => isPodium(r.entryId) && r.rank === rank);
  const chosen = chosenResult && entries.find(e => e.id === chosenResult.entryId);
  if (!chosen) throw new Error(`Rank ${rank} is not available for this match`);
  const winnerTeam = Number(chosen.team.replace(/\D/g, '')) || 1;
  const extras = ownerRefundTeams(cfg.prefix, winnerTeam, winnerTeam); // owner team count = winning user's T number (T6 → 6 teams: 1 winner + 5 × ₹49)
  const strip = ({ userId: _u, ...e }: ContestEntry) => e as ContestEntry;
  const podium = entries.filter(e => isPodium(e.id)).map(e => e.id === chosen.id ? { ...strip(e), userId: viewerId } : strip(e));
  const rest = entries.filter(e => !isPodium(e.id) && !isExtra(e.id));
  const nextEntries = [
    ...podium,
    ...extras.map(({ id, team }) => ({ id, user: chosen.user, code: chosen.code, team, userId: viewerId, players: [], captain: '', viceCaptain: '' })),
    ...rest,
  ];
  const nextResults = [
    ...results.filter(r => isPodium(r.entryId)),
    ...extras.map(({ id, payout }) => ({ entryId: id, points: null, rank: null, payout })),
    ...results.filter(r => !isPodium(r.entryId) && !isExtra(r.entryId)),
  ];
  return { entries: nextEntries, referenceResults: nextResults, results: nextResults.map(r => ({ ...r, payout: 0 })), chosen: { user: chosen.user, team: chosen.team, payout: chosenResult!.payout } };
}

/** Older screenshot matches of a number: its winning team shows the admin-chosen old winning (₹49 or ₹60); other teams keep their shown amount. */
export function oldWinOverrides(entries: ContestEntry[], results: ContestResult[], viewerId: string, oldWin: 49 | 60) {
  const out: Record<string, number> = {};
  for (const e of entries) {
    if (e.userId !== viewerId) continue;
    const pay = results.find(r => r.entryId === e.id)?.payout ?? 0;
    out[e.id] = pay > oldWin ? oldWin : pay;
  }
  return out;
}
