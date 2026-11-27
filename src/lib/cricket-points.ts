import type { PlayerScore } from "./contest-model";

/** Provider totals are authoritative: never add innings again or turn invalid values into zero. */
export function parseCricketPoints(payload: unknown): PlayerScore[] {
  const response = payload as { status?: string; data?: { totals?: { name?: string; points?: unknown }[]; innings?: Record<string, { name?: string; points?: unknown }[]>[] } } | null;
  if (response?.status !== "success") return [];
  const totals = response.data?.totals;
  const rows = totals?.length ? totals : (response.data?.innings ?? []).flatMap((inning) => ["batting", "bowling", "catching"].flatMap((key) => inning[key] ?? []));
  const values = new Map<string, number>();
  for (const row of rows) {
    const name = row.name?.trim();
    if (!name || row.points === null || row.points === undefined || row.points === "" || !Number.isFinite(Number(row.points))) return [];
    if (totals?.length && values.has(name)) return [];
    values.set(name, (values.get(name) ?? 0) + Number(row.points));
  }
  return [...values].map(([name, pts]) => ({ name, pts })).sort((a, b) => b.pts - a.pts);
}