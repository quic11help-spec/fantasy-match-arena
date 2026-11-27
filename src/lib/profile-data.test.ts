import { expect, it, vi } from "vitest";
import { QueryClient } from "@tanstack/react-query";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { loadProfile } from "./profile-data";

function client(profileError: unknown = null, roleError: unknown = null) {
  const maybeSingle = vi.fn().mockResolvedValue({
    data: profileError
      ? null
      : {
          phone: "7806036496",
          username: "User486779JH",
          short_id: 123,
          balance: 10116,
          withdrawable: 49,
        },
    error: profileError,
  });
  const db = {
    auth: {
      getSession: vi
        .fn()
        .mockResolvedValue({ data: { session: { user: { id: "one" } } }, error: null }),
    },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle }) }) }),
    rpc: vi.fn().mockResolvedValue({ data: roleError ? null : true, error: roleError }),
  };
  return db as unknown as SupabaseClient<Database>;
}

it("preserves successful profile balances and role", async () => {
  expect(await loadProfile(client())).toMatchObject({
    id: "one",
    balance: 10116,
    withdrawable: 49,
    isAdmin: true,
  });
});
it("does not turn profile read failure into a zero balance", async () => {
  await expect(loadProfile(client(new Error("offline")))).rejects.toThrow("account");
});
it("does not turn role failure into successful non-admin data", async () => {
  await expect(loadProfile(client(null, new Error("offline")))).rejects.toThrow("account");
});
it("retains last-good profile in the query cache after failed refresh", async () => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  await qc.fetchQuery({ queryKey: ["profile"], queryFn: () => loadProfile(client()) });
  await expect(
    qc.fetchQuery({
      queryKey: ["profile"],
      queryFn: () => loadProfile(client(new Error("offline"))),
    }),
  ).rejects.toThrow();
  expect(qc.getQueryData(["profile"])).toMatchObject({ balance: 10116 });
  qc.clear();
});
