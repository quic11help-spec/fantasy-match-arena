/** Unknown or incomplete rosters have no display score, not zero. */
export function teamDisplayTotal(values: ({ effective: number } | null)[]): number | null {
  if (values.length !== 11 || values.some(value => !value || !Number.isFinite(value.effective))) return null;
  return values.reduce((sum, value) => sum + (value?.effective ?? 0), 0);
}