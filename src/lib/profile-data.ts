import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

/** Shared profile read; a failed response is never an authoritative zero balance. */
export async function loadProfile(db: SupabaseClient<Database>) {
  const { data, error } = await db.auth.getSession();
  if (error) throw new Error("Could not load your session");
  const user = data.session?.user;
  if (!user) return null;
  const [profile, role] = await Promise.all([
    db.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    db.rpc("has_role", { _user_id: user.id, _role: "admin" }),
  ]);
  if (profile.error || role.error || !profile.data) {
    throw new Error("Could not load your account. Please retry.");
  }
  const p = profile.data;
  return {
    id: user.id,
    phone: p.phone,
    username: p.username || `User${p.phone.slice(-6)}`,
    shortId: p.short_id,
    userCode: (p.user_code ?? "").trim(),
    balance: Number(p.balance),
    withdrawable: Number(p.withdrawable),
    suspended: Boolean(p.suspended_at),
    suspensionReason: p.suspension_reason ?? "",
    withdrawBlocked: Boolean(p.withdraw_blocked_at),
    withdrawReverifyAt: p.withdraw_reverify_at ?? null,
    withdrawVerifyAmount: p.withdraw_verify_amount == null ? null : Number(p.withdraw_verify_amount),
    isAdmin: Boolean(role.data),
  };
}
