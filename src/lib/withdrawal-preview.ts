// Owner-only display sample: never written to transactions or balances.
const WITHDRAWAL_PREVIEW_MIN_INTERVAL = 30_000;
const WITHDRAWAL_PREVIEW_MAX_INTERVAL = 40_000;
const WITHDRAWAL_PREVIEW_INTERVAL = 35_000;
const WITHDRAWAL_PREVIEW_USERS = 500;
export const WITHDRAWAL_PREVIEW_AMOUNTS = [
  500, 1_000, 2_000, 5_000, 10_000, 50_000, 500_000, 1_000_000, 1_500_000, 2_000_000,
] as const;
export type WithdrawalPreview = { id: string; name: string; amount: number; at: string };

// 500 distinct, stable user names (User + 5 digits).
export const WITHDRAWAL_PREVIEW_NAMES: string[] = (() => {
  const names: string[] = [];
  const seen = new Set<number>();
  let x = 48271;
  while (names.length < WITHDRAWAL_PREVIEW_USERS) {
    x = (x * 16807) % 2147483647;
    const n = 10_000 + (x % 90_000);
    if (!seen.has(n)) { seen.add(n); names.push(`User${n}`); }
  }
  return names;
})();

export function nextPreviewDelay(random = Math.random()): number {
  return Math.round(WITHDRAWAL_PREVIEW_MIN_INTERVAL + random * (WITHDRAWAL_PREVIEW_MAX_INTERVAL - WITHDRAWAL_PREVIEW_MIN_INTERVAL));
}

export function previewWithdrawal(sequence: number, now: number, random = Math.random()): WithdrawalPreview {
  const index = Math.min(WITHDRAWAL_PREVIEW_AMOUNTS.length - 1, Math.max(0, Math.floor(random * WITHDRAWAL_PREVIEW_AMOUNTS.length)));
  // Step through all 500 users before repeating.
  const name = WITHDRAWAL_PREVIEW_NAMES[(sequence * 137) % WITHDRAWAL_PREVIEW_USERS] ?? "User10000";
  return { id: `withdrawal-test-${sequence}`, name, amount: WITHDRAWAL_PREVIEW_AMOUNTS[index] ?? 500, at: new Date(now).toISOString() };
}

export function initialWithdrawalPreviews(now: number): WithdrawalPreview[] {
  const start = [5_000, 500_000, 1_000, 1_000_000, 50_000];
  return start.map((amount, i) => ({ ...previewWithdrawal(i, now - i * WITHDRAWAL_PREVIEW_INTERVAL), amount }));
}
