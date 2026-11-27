type M = { id: string; league: string; start?: number; footer?: string; time: string; score?: { a?: string | undefined; b?: string | undefined } | undefined };

/** Sports tab: live + upcoming fixtures from the feed only (finished ones drop out), grouped by league, soonest first. */
export function sportsGroups<T extends M>(list: T[], now = Date.now()): [string, T[]][] {
  const open = list.filter((m) => !m.footer && m.start).sort((a, b) => (a.start ?? 0) - (b.start ?? 0));
  const out = new Map<string, T[]>();
  for (const m of open) out.set(m.league, [...(out.get(m.league) ?? []), m]);
  return [...out.entries()].slice(0, 12).map(([k, v]) => [k, v.slice(0, 6)]);
}

export function sportsWhen(m: M, now = Date.now()) {
  const s = m.start ?? 0;
  const live = s <= now;
  const label = new Date(s).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false }).replace(/,/g, "").replace(/^(\w+) (\d+) (\w+)/, "$1, $2 $3");
  const h = Math.round((s - now) / 3_600_000);
  return { live, label, hint: live ? "In Play" : h < 1 ? "soon" : h < 48 ? `in ${h} hrs` : "" };
}
