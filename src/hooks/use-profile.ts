import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { loadProfile } from "@/lib/profile-data";

export function useProfile() {
  return useQuery({
    queryKey: ["profile"],
    queryFn: () => loadProfile(supabase),
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: "always",
    refetchInterval: 30_000,
  });
}

export function money(n: number) {
  if (n < 0.01) return "<0.01";
  return n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}
