import { shownFilled } from "@/lib/board-fill";
import { BadgeCheck, Trophy, TrendingUp } from "lucide-react";
import type { Contest } from "@/lib/contest-model";
import { payoutDistribution } from "@/lib/winning-calculator";

/** Maximum spots when a flexible contest fills beyond its guaranteed size (reference: ₹39.20 L guaranteed → ₹1.17 Cr max). */
const MAX_SPOT_FACTOR = 3;
const floor2 = (v: number) => (Math.floor(v * 100 + 1e-9) / 100).toFixed(2).replace(/\.00$/, "");
const shortRupees = (a: number) => a >= 1e7 ? `₹${floor2(a / 1e7)} Cr` : a >= 1e5 ? `₹${floor2(a / 1e5)} L` : `₹${a.toLocaleString("en-IN")}`;
export const longRupees = (a: number) => a >= 1e7 ? `₹${floor2(a / 1e7)} Crores` : a >= 1e5 ? `₹${floor2(a / 1e5)} Lakhs` : `₹${a.toLocaleString("en-IN")}`;

export function contestConfig(contest: Contest, max = false) {
  const base = contest.payout_config ?? { totalTeams: contest.total_spots, entryFee: contest.entry_fee || 49, poolPercent: 80 };
  if (!max) return base;
  // Fixed small-contest ladders (Head-to-Head etc.) never grow.
  if ((base as { fixedTiers?: unknown[] }).fixedTiers?.length) return base;
  const { fixedPool: _f, ...rest } = base as typeof base & { fixedPool?: number };
  return { ...rest, totalTeams: contest.total_spots * MAX_SPOT_FACTOR, ...(_f ? { fixedPool: _f * MAX_SPOT_FACTOR } : {}) };
}

export function contestStats(contest: Contest) {
  // Copied from the original app: show its exact 1st prize, winners % and max pool.
  const d = (contest.payout_config as { display?: { winPct: number; maxPool: number; first: number } } | null)?.display;
  if (d) return { first: d.first, percent: d.winPct, maxPool: d.maxPool };
  try {
    const g = payoutDistribution(contestConfig(contest));
    let m = g;
    try { m = payoutDistribution(contestConfig(contest, true)); } catch { /* growth ladder unavailable: show guaranteed */ }
    const winners = g.tiers.reduce((s, t) => s + (t.to - t.from + 1), 0);
    return { first: g.tiers[0]?.amount ?? 0, percent: Math.round((winners / contest.total_spots) * 100), maxPool: m.tiers.reduce((s, t) => s + (t.to - t.from + 1) * t.amount, 0) };
  } catch { return null; }
}

function FirstCoin() {
  return <span className="rf-coin" aria-hidden><i>1</i><small>st</small></span>;
}

function ContestFooter({ contest, onOpen }: { contest: Contest; onOpen: () => void }) {
  const s = contestStats(contest);
  return <button type="button" onClick={onOpen} className="rf-card-foot">
    <span className="rf-foot-pill"><FirstCoin /><b>{s ? shortRupees(s.first) : "—"}</b><Trophy className="rf-trophy" strokeWidth={1.6} /><span>{s ? `${s.percent}%` : "—"}</span></span>
    <span className="rf-foot-m"><span className="rf-mbox">M</span><span>{(contest.payout_config as { maxTeams?: number } | null)?.maxTeams ?? 20}</span></span>
    <span className="rf-foot-max"><TrendingUp className="rf-trend" strokeWidth={2} /><b>{s ? longRupees(s.maxPool) : "—"}</b><span className="rf-caret" aria-hidden /></span>
  </button>;
}

/** Display like the original card: "₹4,00,000" -> "₹4 Lakhs", "₹1,00,00,000" -> "₹1 Crore". Other values unchanged. */
export function shortPrize(prize: string): string {
  const m = /^₹([\d,]+)$/.exec(prize.trim());
  if (!m || !m[1]) return prize;
  const n = Number(m[1].replace(/,/g, ""));
  const fmt = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/\.?0+$/, ""));
  if (n >= 1e7) { const v = n / 1e7; return `₹${fmt(v)} ${v === 1 ? "Crore" : "Crores"}`; }
  if (n >= 1e5) { const v = n / 1e5; return `₹${fmt(v)} ${v === 1 ? "Lakh" : "Lakhs"}`; }
  return prize;
}

function Guaranteed({ kind }: { kind?: string | undefined }) {
  if (kind === "Flexible") return <p className="rf-guar">Flexible Prize Pool</p>;
  if (kind === "Prize Pool") return <p className="rf-guar">Prize Pool</p>;
  if (kind === "Guaranteed GPP") return <p className="rf-guar"><BadgeCheck className="rf-tick" strokeWidth={2.4} />Guaranteed Prize Pool</p>;
  return <p className="rf-guar"><BadgeCheck className="rf-tick" strokeWidth={2.4} />Guaranteed <i>plus</i><sup>✦</sup> Prize Pool</p>;
}
const kindOf = (c: Contest) => (c as Contest & { contest_slug?: string | null }).contest_slug ? (c.title === "Guaranteed" ? "Guaranteed GPP" : c.title) : undefined;

export function UpcomingContest({ contest, onOpen, onJoin, detail = false }: { contest: Contest; onOpen: () => void; onJoin: () => void; detail?: boolean }) {
  const taken = shownFilled(contest);
  const left = Math.max(0, contest.total_spots - taken);
  const filled = taken / Math.max(1, contest.total_spots);
  const s = contestStats(contest);
  const progress = <div className="rf-progress" role="progressbar" aria-valuenow={taken} aria-valuemax={contest.total_spots}><span style={{ width: `${Math.max(filled * 100, filled > 0 ? 1 : 0)}%` }} /></div>;
  const spots = <div className="rf-spots"><span className="rf-left">{left.toLocaleString("en-IN")} Left</span><span>{contest.total_spots.toLocaleString("en-IN")} spots</span></div>;
  if (detail) return <article className="rf-detail">
    <div className="rf-detail-top"><div><Guaranteed kind={kindOf(contest)} /><p className="rf-prize">{shortPrize(contest.prize)}</p></div><div className="text-right"><p className="rf-maxlabel"><TrendingUp className="rf-trend" strokeWidth={2} />Max Prize Pool</p><p className="rf-prize rf-prize-max">{s ? longRupees(s.maxPool) : "—"}</p></div></div>
    {spots}{progress}
    <button type="button" onClick={onJoin} className="rf-join">JOIN ₹{contest.entry_fee || 49}</button>
    <ContestFooter contest={contest} onOpen={() => {}} />
  </article>;
  return <article className="rf-card">
    <div className="rf-card-main" onClick={onOpen}>
      <Guaranteed kind={kindOf(contest)} />
      <div className="rf-prize-row"><p className="rf-prize">{shortPrize(contest.prize)}</p><button type="button" onClick={(e) => { e.stopPropagation(); onJoin(); }} className="rf-fee">₹{contest.entry_fee || 49}</button></div>
      {spots}{progress}
    </div>
    <ContestFooter contest={contest} onOpen={onOpen} />
  </article>;
}
