/** Payment destinations come exclusively from the current saved settings. */
export function currentPaymentUpis(ids: readonly string[] | null | undefined): string[] {
  return [...new Set((ids ?? []).map((id) => id.trim()).filter(Boolean))];
}