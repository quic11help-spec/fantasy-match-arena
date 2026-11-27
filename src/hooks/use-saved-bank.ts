import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { saveOwnBank } from "@/lib/come.functions";
import { authoritativeBank } from "@/lib/bank-form";
import { supabase } from "@/integrations/supabase/client";
import { bankStorageKey, savedBank, type SavedBank } from "@/lib/saved-bank";

export function useSavedBank(userId?: string) {
  const qc = useQueryClient();
  const saveFn = useServerFn(saveOwnBank);
  const [bank, setBank] = useState<SavedBank | null>(null);
  const history = useQuery({
    queryKey: ["my-withdrawals", userId],
    enabled: Boolean(userId),
    refetchInterval: 5000,
    refetchOnWindowFocus: "always",
    queryFn: async () => {
      const result = await supabase
        .from("transactions")
        .select("id, amount, status, created_at, details")
        .eq("user_id", userId ?? "")
        .eq("kind", "withdraw")
        .order("created_at", { ascending: false })
        .limit(20);
      if (result.error) throw new Error("Could not load withdrawal history");
      return result.data ?? [];
    },
  });
  // Server fields are authoritative, including admin-cleared values.
  const adminBank = useQuery({
    queryKey: ["admin-bank", userId],
    refetchInterval: 5000,
    refetchOnWindowFocus: "always",
    enabled: Boolean(userId),
    queryFn: async () => {
      const result = await supabase.from("profiles").select("bank_details, bank_set_at").eq("id", userId ?? "").maybeSingle();
      if (result.error) throw new Error("Could not load bank account");
      return { fields: authoritativeBank(result.data?.bank_details, true, null) };
    },
  });
  useEffect(() => {
    setBank(null);
  }, [userId]);
  useEffect(() => {
    if (!userId) return;
    if (!adminBank.data) return;
    const previous = savedBank(adminBank.data.fields);
    setBank(previous);
    try { localStorage.removeItem(bankStorageKey(userId)); localStorage.removeItem(`${bankStorageKey(userId)}:at`); } catch { /* server remains authoritative */ }
  }, [userId, history.data, adminBank.data]);
  async function save(value: SavedBank) {
    if (!userId) throw new Error("Sign in required");
    await saveFn({ data: value });
    qc.setQueryData(["admin-bank", userId], { fields: value });
    void qc.invalidateQueries({ queryKey: ["admin-bank", userId] });
    setBank(value);
  }
  return { bank, fields: adminBank.data?.fields, loaded: adminBank.isSuccess, save, history };
}
