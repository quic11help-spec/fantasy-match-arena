import { contestResults, displayPayouts, type Contest } from "./contest-model";
import { ownerReferenceTiers } from "./owner-rank-reference";
import { breakup } from "./prize-breakup";

/**
 * Rupee amount for the "1st" chip on every contest card. Always returns a value when the contest
 * has a prize so the chip never shows "—": reference ladder → frozen rank-1 payout → simulation
 * first prize → standard prize ladder. Display only; never used for settlement.
 */
export function firstPrizeAmount(contest: Contest): number | null {
  const ref = ownerReferenceTiers(contest)?.find((t) => t.from === 1)?.amount;
  if (ref) return ref;
  const sim = contest.final_snapshot?.simulation?.firstPrize;
  if (sim) return sim;
  const ranked = displayPayouts(contest, contestResults(contest, contest.final_snapshot?.points ?? [])).find((r) => r.rank === 1)?.payout;
  if (ranked) return ranked;
  return breakup(contest.prize, Math.max(1, contest.total_spots || 218401))[0]?.amount ?? null;
}

export function firstPrizeLabel(amount: number | null) {
  if (!amount) return "—";
  return amount >= 100000 ? `₹${+(amount / 100000).toFixed(2)} L` : `₹${amount.toLocaleString("en-IN")}`;
}
