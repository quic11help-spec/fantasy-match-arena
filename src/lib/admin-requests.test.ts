import { expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { loadAdminRequests } from "./admin-requests";

function fixture(error: unknown = null) {
  let rows = Array.from({ length: 201 }, (_, i) => ({
    id: i,
    status: i === 200 ? "pending" : "approved",
    details: { utr: "paid" },
  }));
  const calls: string[] = [];
  const query = {
    select: () => query,
    eq: (_: string, value: string) => {
      calls.push("filter");
      rows = rows.filter((r) => r.status === value);
      return query;
    },
    not: () => query,
    neq: () => query,
    order: () => query,
    range: async (from: number, to: number) => {
      calls.push("range");
      return { data: rows.slice(from, to + 1), count: rows.length, error };
    },
  };
  return { db: { from: () => query } as unknown as SupabaseClient<Database>, calls };
}
it("finds pending UTR behind 200 newer approved transactions by filtering before pagination", async () => {
  const f = fixture();
  expect(await loadAdminRequests(f.db, true, 0)).toEqual({
    rows: [{ id: 200, status: "pending", details: { utr: "paid" } }],
    total: 1,
  });
  expect(f.calls).toEqual(["filter", "range"]);
});
it("pages request history without dropping older rows", async () => {
  expect((await loadAdminRequests(fixture().db, false, 4)).rows.map((r) => r.id)).toEqual([200]);
});
it("never represents a failed queue read as a successful empty queue", async () => {
  await expect(loadAdminRequests(fixture(new Error("offline")).db, true, 0)).rejects.toThrow(
    "requests",
  );
});
