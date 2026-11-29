import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { AccountSuspensionGate } from "@/components/come/AccountSuspensionGate";

/** Session check that survives brief network drops and token-refresh races. */
async function hasSession() {
  const first = await supabase.auth.getSession();
  if (first.data.session) return true;
  // A refresh may be in flight (app reopened, tab woke up): retry before giving up.
  for (const wait of [300, 900]) {
    await new Promise((r) => setTimeout(r, wait));
    const again = await supabase.auth.getSession();
    if (again.data.session) return true;
    const ref = await supabase.auth.refreshSession().catch(() => null);
    if (ref?.data.session) return true;
  }
  return false;
}

export const Route = createFileRoute("/_authenticated")({
  staticData: { sitemap: "exclude-subtree" },
  ssr: false,
  // Local session check: no network round-trip per click. Users are only sent
  // to login when the session is truly gone (e.g. they tapped Logout).
  beforeLoad: async () => {
    if (!(await hasSession())) throw redirect({ to: "/" });
  },
  component: () => <AccountSuspensionGate><Outlet /></AccountSuspensionGate>,
});
