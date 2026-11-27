/** Cap selected stakes at the spendable balance, preserving paise and zero wallets. */
export function walletBet(requested: number, balance: number) {
  const available = Number.isFinite(balance) ? Math.max(0, Math.round(balance * 100)) : 0;
  const desired = Number.isFinite(requested) ? Math.max(0, Math.round(requested * 100)) : 0;
  return Math.min(desired, available) / 100;
}