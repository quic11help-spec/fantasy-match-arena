import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type MarketOption = { key: string; short: string; name: string; odds: number; pct: number; logo?: string };
export type Market = { id: string; question: string; category?: string; kind?: string; tour?: string | null; options?: MarketOption[] | null; lock_at: string; yes_pct: number; yes_odds: number; no_odds: number; status: string; result: string | null };
export type Bet = { id: string; market_id: string; side: string; amount: number; odds: number; payout: number; status: string; created_at: string };

let ensureAt = 0;
let ensurePromise: Promise<unknown> = Promise.resolve();
function ensureMarketsSoon() {
  if (Date.now() - ensureAt > 55_000) {
    ensureAt = Date.now();
    ensurePromise = import("@/lib/cricket.functions").then((f) => f.ensurePredictionMarkets()).catch(() => null);
  }
  return ensurePromise;
}
export const marketsQuery = queryOptions({
  queryKey: ["prediction-markets"],
  queryFn: async () => {
    // Every surface makes sure each upcoming match has its questions, but saved cards show at once
    // instead of waiting for that check; new questions appear on the next refresh.
    const ensuring = ensureMarketsSoon();
    const read = async () => {
      const { data, error } = await supabase.from("prediction_markets").select("*").order("lock_at").order("created_at");
      if (error) throw error;
      return ((data ?? []) as Market[]).sort((a,b) => Number(isMarketOpen(b)) - Number(isMarketOpen(a)));
    };
    const rows = await read();
    if (rows.some(isMarketOpen)) return rows;
    await ensuring;
    return read();
  },
  staleTime: 30_000,
  refetchInterval: 60_000,
  refetchOnWindowFocus: 'always',
});

/** One list of choices for every market: YES/NO, or the original Match Winner teams (incl. DRAW) with their own odds. */
export const marketOptions = (m: Market): MarketOption[] => m.options?.length ? m.options : [
  { key: "yes", short: "YES", name: "YES", odds: Number(m.yes_odds), pct: Number(m.yes_pct) },
  { key: "no", short: "NO", name: "NO", odds: Number(m.no_odds), pct: Math.round((100 - Number(m.yes_pct)) * 10) / 10 },
];
export const optionLabel = (m: Market | undefined, side: string) => m?.options?.find((o) => o.key === side)?.short ?? side.toUpperCase();
export const isMarketOpen = (m: Market, now = Date.now()) => m.status === 'open' && Number.isFinite(Date.parse(m.lock_at)) && Date.parse(m.lock_at) > now;
export const availableMarkets = (markets: Market[], now = Date.now()) => markets.filter(m => isMarketOpen(m, now));
/** Every available match remains reachable in Home's horizontal list; never truncate to four questions. */
export const suggestedMarkets = (markets: Market[], now = Date.now()) => availableMarkets(markets, now);
export const marketsForCategory = (markets: Market[], tab: 'trending' | 'all' | 'cricket' | 'football') =>
  tab === 'trending' || tab === 'all' ? markets : markets.filter(m => (m.category ?? 'cricket') === tab);

export const myBetsQuery = queryOptions({
  queryKey: ["prediction-bets"],
  queryFn: async () => {
    const { data, error } = await supabase.from("prediction_bets").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []) as Bet[];
  },
  staleTime: 15_000,
});

/** Potential return shown before placing: amount × multiplier, rounded to paise. */
export const potentialWin = (amount: number, odds: number) => Math.round(amount * odds * 100) / 100;

export function lockLabel(lockAt: string, now = Date.now()) {
  const ms = new Date(lockAt).getTime() - now;
  if (!Number.isFinite(ms) || ms <= 0) return null;
  const m = Math.floor(ms / 60000), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60);
  return d ? `${d}d ${h}h` : `${h}h ${m % 60}m`;
}
