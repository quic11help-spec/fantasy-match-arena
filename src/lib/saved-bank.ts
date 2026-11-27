export type SavedBank = { name: string; account: string; ifsc: string };
export const bankStorageKey = (userId: string) => `come-bank:${userId}`;
export function maskBankAccount(account: string): string {
  const value = account.trim();
  if (!value) return "";
  if (value.length <= 4) return "•".repeat(value.length);
  return `${"•".repeat(value.length - 4)} ${value.slice(-4)}`;
}
export function maskBankIfsc(ifsc: string): string {
  return maskBankAccount(ifsc);
}
export function savedBank(value: unknown): SavedBank | null {
  if (!value || typeof value !== "object") return null;
  const b = value as Record<string, unknown>;
  if (typeof b["name"] !== "string" || typeof b["account"] !== "string" || typeof b["ifsc"] !== "string") return null;
  if (!b["name"].trim() || !b["account"].trim() || !b["ifsc"].trim()) return null;
  return { name: b["name"].trim(), account: b["account"].trim(), ifsc: b["ifsc"].trim() };
}
export function readSavedBank(storage: Pick<Storage, "getItem">, userId: string): SavedBank | null {
  try { return savedBank(JSON.parse(storage.getItem(bankStorageKey(userId)) ?? "null")); }
  catch { return null; }
}