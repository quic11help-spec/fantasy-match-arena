import { validateEntry, teamRuleError, type ContestEntry } from "./contest-model";
export const PAID_ENTRY_FEE = 49;
export function validatePaidTeam(entry: ContestEntry) {
  validateEntry(entry);
  const why = teamRuleError(entry.players); if (why) throw new Error(why);
}
export function entryDebit(balance: number, withdrawable: number) {
  if (!Number.isFinite(balance) || balance<PAID_ENTRY_FEE) throw new Error("Not enough balance. Add money first");
  return { balance: balance-PAID_ENTRY_FEE, withdrawable: Math.max(0,withdrawable-Math.max(PAID_ENTRY_FEE-Math.max(balance-withdrawable,0),0)) };
}