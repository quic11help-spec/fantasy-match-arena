import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { LiveBoard } from "@/lib/live-demo";

export const liveBoardQuery = queryOptions({
  queryKey: ["live-board"],
  staleTime: 30_000,
  queryFn: async () => ((await supabase.from("app_settings").select("live_board").eq("id", 1).single()).data?.live_board ?? {}) as LiveBoard,
});

/** Admin switch: show the promo banners on Home (off by default). */
export const bannersQuery = queryOptions({
  queryKey: ["banners-on"],
  staleTime: 60_000,
  queryFn: async () => !!(await supabase.from("app_settings").select("banners_on").eq("id", 1).single()).data?.banners_on,
});
