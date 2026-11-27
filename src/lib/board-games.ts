// Free-play board games against the computer; no wallet or points involved.
export const SNAKES: Record<number, number> = { 16: 6, 47: 26, 49: 11, 56: 53, 62: 19, 64: 60, 87: 24, 93: 73, 95: 75, 98: 78 };
export const LADDERS: Record<number, number> = { 1: 38, 4: 14, 9: 31, 21: 42, 28: 84, 36: 44, 51: 67, 71: 91, 80: 100 };
/** Snakes & Ladders: overshooting 100 keeps the token in place. */
export function snakesMove(pos: number, roll: number): number {
  const next = pos + roll;
  if (next > 100) return pos;
  return SNAKES[next] ?? LADDERS[next] ?? next;
}
// Ludo: 52-square ring, 5 home-column squares, finish at step 57; step 0 = still in yard.
export const LUDO_FINISH = 57;
/** Absolute ring square for a token of a player whose start offset is `offset` (0 or 26). */
export function ringSquare(step: number, offset: number): number | null {
  if (step < 1 || step > 51) return null;
  return ((step - 1 + offset) % 52) + 1;
}
/** A token leaves the yard only on a 6 (or a 6 on either die in 2-dice mode); finishing needs an exact count. */
export function ludoTarget(step: number, roll: number, dice: number[]): number | null {
  if (step === LUDO_FINISH) return null;
  if (step === 0) return dice.includes(6) ? 1 : null;
  const next = step + roll;
  return next > LUDO_FINISH ? null : next;
}
