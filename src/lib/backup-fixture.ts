import type { Match } from "@/components/come/MatchCard";

type ProviderRow = { id: string; teams: string[]; teamInfo?: { shortname?: string | undefined }[]; dateTimeGMT: string; matchStarted?: boolean; matchEnded?: boolean };
const norm = (s = "") => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const sameSide = (want: Match["a"], name = "", short = "") =>
  norm(want.name) === norm(name) || (!!short && norm(want.code) === norm(short));

/** Confirms a backup-source (cb-) fixture is the same upcoming match the card shows; returns its real start time. */
export function verifyBackupFixture(rows: ProviderRow[], match: Match, now = Date.now()) {
  const row = rows.find((r) => r.id === (match.providerId || match.id));
  if (!row || row.matchStarted || row.matchEnded) return null;
  const sides = row.teams.map((name, i) => ({ name, short: row.teamInfo?.[i]?.shortname ?? "" }));
  const ok = [match.a, match.b].every((t) => sides.some((s) => sameSide(t, s.name, s.short)));
  const start = Date.parse(row.dateTimeGMT);
  const day = (ms: number) => new Date(ms).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  const sameDay = !match.start || day(match.start) === day(start);
  return ok && sameDay && Number.isFinite(start) && start > now ? start : null;
}

/** Mega shown by the public source for the same two sides and day (server-read, never client supplied). */
export function sourceMegaFor(source: Match[], match: Match) {
  const key = (m: Match) => [m.a.name, m.b.name].map(norm).sort().join(":");
  const day = (ms = 0) => new Date(ms).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  return source.find((m) => key(m) === key(match) && day(m.start) === day(match.start))?.prize || "";
}
