import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

// Identity for presentation only; protected operations still verify the caller server-side.
export const userIdQuery = queryOptions({
  queryKey: ["me-id"],
  staleTime: 5 * 60_000,
  queryFn: async () => (await supabase.auth.getSession()).data.session?.user.id ?? "",
});