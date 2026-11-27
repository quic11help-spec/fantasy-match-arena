import { supabase } from "@/integrations/supabase/client";

const FRIENDLY: Record<string, string> = { "Insufficient balance": "Wallet mein balance kam hai — deposit karein", "Please log in": "Pehle login karein" };
/** Calls a server-side casino round; the database debits the bet and credits any win atomically. */
export async function casinoRpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await (supabase.rpc as unknown as (f: string, a: Record<string, unknown>) => Promise<{ data: unknown; error: { message: string } | null }>)(fn, args);
  if (error) throw new Error(FRIENDLY[error.message] ?? error.message);
  return data as T;
}
