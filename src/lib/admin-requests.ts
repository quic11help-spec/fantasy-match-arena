import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export const REQUEST_PAGE_SIZE = 50;
export async function loadAdminRequests(
  db: SupabaseClient<Database>,
  utrOnly: boolean,
  page: number,
) {
  let query = db.from("transactions").select("*, profiles(phone)", { count: "exact" });
  if (utrOnly)
    query = query.eq("status", "pending").not("details->>utr", "is", null).neq("details->>utr", "");
  const result = await query
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(page * REQUEST_PAGE_SIZE, (page + 1) * REQUEST_PAGE_SIZE - 1);
  if (result.error) throw new Error("Could not load payment requests");
  return { rows: result.data ?? [], total: result.count ?? 0 };
}
