import type { ContestEntry, ContestResult } from './contest-model';
import { ownerRefundTeams } from './owner-refund-teams';
import { ENGAUS02_OWNER } from './engaus02-owner-reference';
import { ADKRDV02_OWNER } from './adkrdv02-owner-reference';

/**
 * Matches the admin Rank Switch lists: only screenshot matches built on the owner's request with rank 1/2/3 teams.
 * Older matches stay out because their rank 2/3 teams were never supplied. Add every new screenshot match here.
 */
export const RANK_SWITCH_MATCH_IDS: string[] = [ENGAUS02_OWNER.id, ADKRDV02_OWNER.id];

/**
 * Admin rank switch for screenshot reference matches (display-only).
 *
 * Any completed screenshot match can be switched, old or new: the chosen screenshot rank (1/2/3) becomes that
 * number's winning team and the number's other teams show the fixed ₹49 refund. The number always keeps exactly
 * as many teams as the winning team's T label (T6 → 6 teams: the winner plus five ₹49 teams). Frozen settlement
 * payouts stay zero and wallets are never touched.
 */

/** `engaus02-owner-rank-1`, `hbwpsw19-rank-2`, `uabutt18-rank3`, `sswpsw21-owner-t2` → the shared team-row prefix. */
export function referenceRankPrefix(entryId: string) {
  return entryId.replace(/-(?:rank|reference|t)[-_]?\d+$/i, '') || entryId;
}

/** Which of rank 1/2/3 a screenshot match really has, read straight from its stored reference results. */
export function referenceRanksAvailable(results: ContestResult[]) {
  return ([1, 2, 3] as const).filter(rank => results.some(r => r.rank === rank));
}

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const teamNumber = (team: string) => Number(team.replace(/\D/g, ''));

/**
 * Make `rank` the viewer's winning team in one screenshot match and rebuild the viewer's ₹49 teams around it.
 * A row that already exists for a team number is kept with its stored payout, so an earlier ₹49/₹60 choice survives.
 */
export function applyReferenceRank(
  entries: ContestEntry[],
  results: ContestResult[],
  opts: { rank: 1 | 2 | 3; viewerId: string; prefix?: string },
) {
  const { rank, viewerId } = opts;
  const podium = new Set(results.filter(r => r.rank !== null && r.rank >= 1 && r.rank <= 3).map(r => r.entryId));
  const chosenResult = results.find(r => r.rank === rank && podium.has(r.entryId));
  const chosen = chosenResult ? entries.find(e => e.id === chosenResult.entryId) : undefined;
  if (!chosen || !chosenResult) throw new Error(`Rank ${rank} is not available for this match`);
  const winnerTeam = teamNumber(chosen.team) || 1;
  if (winnerTeam > 1000) throw new Error('This match has too many teams to switch');
  const prefix = opts.prefix ?? referenceRankPrefix(chosen.id);
  const generated = new RegExp(`^${escapeRegExp(prefix)}-owner-t\\d+$`);

  // The viewer's earlier ₹49 rows, keyed by team number so a stored payout (₹49 or ₹60) is kept on re-apply.
  const previous = new Map<number, ContestEntry>();
  for (const e of entries) {
    if (e.userId !== viewerId || podium.has(e.id)) continue;
    const n = teamNumber(e.team);
    if (Number.isFinite(n) && n > 0) previous.set(n, e);
  }

  // Owner team count = the winning team's T number (T6 → 6 teams: 1 winner + 5 × ₹49), in a stable mixed order.
  const taken = new Set<string>([...podium, ...[...previous.values()].map(e => e.id)]);
  const refunds = ownerRefundTeams(prefix, winnerTeam, winnerTeam).map(({ id, team, payout }) => {
    const n = teamNumber(team);
    const prev = previous.get(n);
    if (prev) {
      return {
        entry: { ...prev, userId: viewerId } as ContestEntry,
        result: { entryId: prev.id, points: null, rank: null, payout: results.find(r => r.entryId === prev.id)?.payout ?? payout },
      };
    }
    const rowId = taken.has(id) ? `${id}-r${rank}` : id;
    taken.add(rowId);
    return {
      entry: { id: rowId, user: chosen.user, code: chosen.code, team, userId: viewerId, players: [], captain: '', viceCaptain: '' } as ContestEntry,
      result: { entryId: rowId, points: null, rank: null, payout },
    };
  });
  const isDropped = (e: ContestEntry) => !podium.has(e.id) && (generated.test(e.id) || e.userId === viewerId);
  const dropped = new Set(entries.filter(isDropped).map(e => e.id));
  const strip = ({ userId: _u, ...e }: ContestEntry) => e as ContestEntry;

  const nextEntries = [
    ...entries.filter(e => podium.has(e.id)).map(e => (e.id === chosen.id ? { ...strip(e), userId: viewerId } : strip(e))),
    ...refunds.map(r => r.entry),
    ...entries.filter(e => !podium.has(e.id) && !dropped.has(e.id)),
  ];
  const nextResults = [
    ...results.filter(r => !dropped.has(r.entryId)),
    ...refunds.map(r => r.result),
  ];
  return {
    entries: nextEntries,
    referenceResults: nextResults,
    results: nextResults.map(r => ({ ...r, payout: 0 })),
    chosen: { user: chosen.user, team: chosen.team, payout: chosenResult.payout },
  };
}

/** Older screenshot matches of a number: its winning team shows the admin-chosen old winning (₹49 or ₹60); other teams are left untouched. */
export function oldWinOverrides(entries: ContestEntry[], results: ContestResult[], viewerId: string, oldWin: 49 | 60) {
  const out: Record<string, number> = {};
  for (const e of entries) {
    if (e.userId !== viewerId) continue;
    const pay = results.find(r => r.entryId === e.id)?.payout ?? 0;
    if (pay > oldWin) out[e.id] = oldWin;
  }
  return out;
}
