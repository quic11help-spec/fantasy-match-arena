/** Local preview only: never used by payment or withdrawal handlers. */
export function parsePreviewFee(value: string): number | null {
  if (!/^\d+(?:\.\d{1,2})?$/.test(value.trim())) return null;
  const amount = Number(value);
  return Number.isFinite(amount) && amount >= 0 ? amount : null;
}

export interface LimitTier {
  limit: number;
  label: string;
  fee: number;
}

function tier(limit: number, label: string): LimitTier {
  return { limit, label, fee: limit / 1000 };
}

/** Sample-only limit tiers for the admin preview; fee is always limit / 1000. */
export const LIMIT_TIERS: LimitTier[] = [
  tier(100000, "₹1 Lakh"),
  tier(200000, "₹2 Lakh"),
  tier(300000, "₹3 Lakh"),
  tier(400000, "₹4 Lakh"),
  tier(500000, "₹5 Lakh"),
  tier(1000000, "₹10 Lakh"),
  tier(1500000, "₹15 Lakh"),
  tier(2000000, "₹20 Lakh"),
  tier(2500000, "₹25 Lakh"),
  tier(5000000, "₹50 Lakh"),
  tier(10000000, "₹1 Crore"),
  tier(20000000, "₹2 Crore"),
  tier(50000000, "₹5 Crore"),
  tier(100000000, "₹10 Crore"),
  tier(200000000, "₹20 Crore"),
];