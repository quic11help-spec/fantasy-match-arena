export const ACCOUNT_SUSPENDED_MESSAGE = "Account suspended";

type AuthContext = { supabase: any; userId: string };

/** Server-side guard for actions that must not run for a suspended account. */
export async function assertActiveAccount(context: AuthContext) {
  const { data, error } = await context.supabase
    .from("profiles")
    .select("suspended_at")
    .eq("id", context.userId)
    .maybeSingle();
  if (error) throw new Error("Could not verify account status");
  if (!data) throw new Error("Account unavailable");
  if (data.suspended_at) throw new Error(ACCOUNT_SUSPENDED_MESSAGE);
}

export function normalizeHeadOfficePhone(value: unknown) {
  const digits = String(value ?? "").replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15 ? digits : "";
}

export function cleanSuspensionReason(value: unknown, suspend: boolean) {
  const reason = String(value ?? "").trim();
  if (suspend && reason.length < 3) throw new Error("Enter a suspension reason");
  if (reason.length > 240) throw new Error("Reason is too long");
  return reason || "Account reactivated by admin";
}
