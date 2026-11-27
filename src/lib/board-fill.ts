import type { Contest } from "./contest-model";

/** Display-only "board" accounts: names that fill the contest view; no team, no account, no wallet, never ranked or paid. */
export type BoardName = { user: string; code?: string; team: string };
type Board = { filled?: number; names?: BoardName[]; openLimit?: number; ownerPreview?: string };

function board(c: Contest): Board {
  return ((c.payout_config as { board?: Board } | null | undefined)?.board) ?? {};
}
/** Spots shown as taken: real entries plus the display-only board count, never above total. */
export function shownFilled(c: Contest) {
  const n = c.entries.length + Math.max(0, Math.floor(board(c).filled ?? 0));
  return Math.min(c.total_spots, n);
}
/** Board names listed after real entries; display only. */
export function boardNames(c: Contest): BoardName[] {
  return board(c).names ?? [];
}
export function boardOpenLimit(c: Contest) {
  return c.private_testing && board(c).openLimit === 20 ? 20 : undefined;
}
export function ownsBoardPreview(c: Pick<Contest, "private_testing" | "payout_config">, userId?: string) {
  const owner = (c.payout_config as { board?: Board } | null | undefined)?.board?.ownerPreview;
  return c.private_testing && !!userId && owner === userId;
}
