export type TeamSelection = { players?: string[]; captain?: string; viceCaptain?: string };
export function teamPoints(team: TeamSelection, points: { name: string; pts: number }[]): number | null {
  if (team.players?.length !== 11 || new Set(team.players).size !== 11 || !team.captain || !team.viceCaptain || team.captain === team.viceCaptain || !team.players.includes(team.captain) || !team.players.includes(team.viceCaptain)) return null;
  const byName = new Map(points.map((p) => [p.name, p.pts]));
  if (!points.length) return null;
  if (team.players.some((name) => !byName.has(name) || !Number.isFinite(byName.get(name)))) return null;
  return team.players.reduce((sum, name) => sum + (byName.get(name) ?? 0) * (name === team.captain ? 2 : name === team.viceCaptain ? 1.5 : 1), 0);
}
export function rankByPoints<T extends { pts: string; rank: string; me: boolean }>(rows: T[]): T[] {
  const sorted = [...rows].sort((a, b) => Number(b.pts) - Number(a.pts));
  let rank = 1;
  const ranked = sorted.map((row, i) => {
    if (i === 0 || Number(row.pts) !== Number(sorted[i - 1]?.pts)) rank = i + 1;
    return { ...row, rank: `#${rank.toLocaleString("en-IN")}` };
  });
  return [...ranked.filter((r) => r.me), ...ranked.filter((r) => !r.me)];
}