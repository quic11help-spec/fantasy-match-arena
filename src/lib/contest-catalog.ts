import { payoutDistribution, type PayoutConfig } from "./winning-calculator";

/** One joinable public contest type offered on every upcoming match (values from the owner's reference app). */
export type ContestTemplate = {
  slug: string;
  kind: "Guaranteed" | "Flexible" | "Prize Pool";
  entry: number;
  spots: number;
  pool: number;
  first: number;
  maxTeams: number;
  /** Display-only taken spots shown before real entries arrive. */
  filled: number;
  /** Original app's winners % and max pool for this contest (display only). */
  winPct?: number;
  maxPool?: number;
};

const t = (slug: string, kind: ContestTemplate["kind"], entry: number, pool: number, first: number, spots: number, left: number, maxTeams = 20): ContestTemplate =>
  ({ slug, kind, entry, pool, first, spots, maxTeams, filled: Math.max(0, spots - left) });

export const CONTEST_SECTIONS: { title: string; contests: ContestTemplate[] }[] = [
  { title: "Trending Now", contests: [
    t("gpp-5", "Guaranteed", 5, 400000, 70000, 100000, 87713),
    t("gpp-19", "Guaranteed", 19, 273000, 45000, 18000, 13662),
    t("gpp-39", "Guaranteed", 39, 53000, 10000, 1700, 925),
    t("gpp-99", "Guaranteed", 99, 54000, 9000, 680, 416, 10),
    t("gpp-149", "Guaranteed", 149, 35700, 6500, 300, 230, 10),
    t("gpp-266", "Guaranteed", 266, 25500, 4400, 120, 103, 10),
  ] },
  { title: "Winner Rush", contests: [t("rush-19", "Flexible", 19, 4780, 180, 280, 181)] },
  { title: "High Rewards", contests: [
    t("hr-75", "Flexible", 75, 12130, 680, 180, 138),
    t("hr-25", "Flexible", 25, 2810, 1000, 125, 97),
    t("hr-525", "Flexible", 525, 51000, 20000, 108, 11),
  ] },
  { title: "Winner Take All", contests: [
    t("wta-35", "Prize Pool", 35, 95, 95, 3, 1, 1),
    t("wta-77", "Prize Pool", 77, 280, 280, 4, 3, 1),
    t("wta-88", "Prize Pool", 88, 390, 390, 5, 3, 1),
  ] },
  { title: "Head-to-Head", contests: [
    t("h2h-15", "Prize Pool", 15, 27, 27, 2, 1, 1),
    t("h2h-25", "Prize Pool", 25, 45, 45, 2, 2, 1),
    t("h2h-50", "Prize Pool", 50, 90, 90, 2, 1, 1),
  ] },
  { title: "2 Winners", contests: [
    t("w2-30", "Prize Pool", 30, 105, 70, 4, 3, 1),
    t("w2-65", "Prize Pool", 65, 235, 150, 4, 1, 1),
    t("w2-100", "Prize Pool", 100, 360, 235, 4, 3, 1),
  ] },
  { title: "8X or Nothing", contests: [
    t("x8-25", "Flexible", 25, 4400, 200, 197, 191),
    t("x8-75", "Flexible", 75, 10800, 600, 161, 60),
    t("x8-125", "Flexible", 125, 13000, 1000, 116, 74),
  ] },
  { title: "4X or Nothing", contests: [
    t("x4-25", "Flexible", 25, 4700, 100, 210, 121),
    t("x4-75", "Flexible", 75, 10500, 300, 157, 11),
    t("x4-125", "Flexible", 125, 14000, 500, 125, 59),
  ] },
  { title: "Multiplier Contests", contests: [
    t("mx-20", "Flexible", 20, 5360, 160, 300, 137),
    t("mx-75", "Flexible", 75, 13500, 600, 200, 163),
    t("mx-125", "Flexible", 125, 13000, 1000, 116, 58, 10),
  ] },
  { title: "More Contests", contests: [
    t("more-1490", "Flexible", 1490, 31600, 10000, 25, 13, 10),
    t("more-1150", "Flexible", 1150, 30000, 10000, 29, 4, 10),
    t("more-989", "Flexible", 989, 22000, 7000, 25, 16, 10),
  ] },
];

export const CONTEST_TEMPLATES = CONTEST_SECTIONS.flatMap((s) => s.contests);
export const templateBySlug = (slug: string) => CONTEST_TEMPLATES.find((c) => c.slug === slug);

/** Payout config for a template: fixed pool, reference 1st prize when the ladder allows it. */
export function templatePayout(tpl: ContestTemplate): PayoutConfig & { board: { filled: number }; maxTeams: number; display?: { winPct: number; maxPool: number; first: number } } {
  const base = { totalTeams: tpl.spots, entryFee: tpl.entry, poolPercent: 100, fixedPool: tpl.pool };
  // Small contests pay exactly like the reference: 1 winner takes all, or 2 winners (first + rest).
  const small = tpl.spots <= 5;
  let cfg: PayoutConfig = small
    ? { ...base, fixedTiers: tpl.first >= tpl.pool ? [{ from: 1, to: 1, amount: tpl.pool }] : [{ from: 1, to: 1, amount: tpl.first }, { from: 2, to: 2, amount: tpl.pool - tpl.first }] }
    : { ...base, firstPrize: tpl.first };
  try { payoutDistribution(cfg); } catch { cfg = base; }
  return { ...cfg, board: { filled: tpl.filled }, maxTeams: tpl.maxTeams, ...(tpl.winPct ? { display: { winPct: tpl.winPct, maxPool: tpl.maxPool ?? tpl.pool, first: tpl.first } } : {}) };
}

