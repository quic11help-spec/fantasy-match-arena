import { SLINDA27_OWNER } from './slinda27-owner-reference';
import { ENGAUS27_OWNER, ENGAUS27_IDS } from './engaus27-owner-reference';
import { ASWSTW26_OWNER } from './aswstw26-owner-reference';
import { MRWBHW25_OWNER } from './mrwbhw25-owner-reference';
import { MRWBHW01_OWNER } from './mrwbhw01-owner-reference';
import { ENGAUS02_OWNER } from './engaus02-owner-reference';
import { ADKRDV02_OWNER } from './adkrdv02-owner-reference';
import { GGMIE24_OWNER } from './ggmie24-owner-reference';
import { ENGAUS24_RANK2 as ENGAUS24_OWNER } from './engaus24-owner-reference';
import { DVSW24_RANK2 as DVSW24_OWNER } from './dvsw24-owner-reference';
import { PAKWSLW23_OWNER } from './pakwslw23-owner-reference';
import { INDAPKS23_OWNER } from './indapks23-owner-reference';
import { BHWASW22_RANK2 as BHWASW22_OWNER } from './bhwasw22-owner-reference';
import { DVMIE22_OWNER } from './dvmie22-owner-reference';
import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Match } from "@/components/come/MatchCard";
import { formatINR } from "@/lib/inr";
import { byRecent } from "@/lib/come-data";
import { myContestCards } from "./my-contests";
import type { Contest } from "./contest-model";
import { LUM_REFERENCE } from "./lum-reference";
import { EMB_REFERENCE } from "./emb-reference";
import { AJM_REFERENCE } from "./ajm-reference";
import { IND_ODI_REFERENCE } from "./ind-odi-reference";
import { STW_REFERENCE } from "./stw-reference";
import { ABD_REFERENCE } from "./abd-reference";
import { MRW_REFERENCE } from "./mrw-reference";
import { OWNER_INDNZ_REFERENCE } from "./owner-indnz-reference";
import { SSW_REFERENCE } from "./ssw-reference";
import { YLS_REFERENCE } from "./yls-reference";
import { PKA_REFERENCE } from "./pka-reference";
import { CWR_REFERENCE } from "./cwr-reference";
import { ABA_REFERENCE } from "./aba-reference";
import { UTT_REFERENCE } from "./utt-reference";
import { HAW_REFERENCE } from "./haw-reference";
import { UTY_REFERENCE } from "./uty-reference";
import { UAB_REFERENCE } from "./uab-reference";
import { PSW_REFERENCE } from "./psw-reference";
import { ABAYLS_REFERENCE } from "./abayls-reference";
import { NZIND13_REFERENCE } from "./nzind13-reference";
import { RDC_REFERENCE } from "./rdc-reference";
import { BHW_REFERENCE } from "./bhw-reference";
import { capOwnerOldWins } from "./owner-old-wins";
import { UABUTT18_OWNER } from "./uabutt18-owner-reference";
import { ASWMRW20 } from './aswmrw20-reference';
import { UTTEME19_OWNER } from './utteme19-owner-reference';
import { HBWPSW19_OWNER } from './hbwpsw19-owner-reference';
import { HBWSTW21_OWNER } from './hbwstw21-owner-reference';
import { AUSENG21_OWNER } from './auseng21-owner-reference';
import { SSWPSW21_OWNER } from './sswpsw21-owner-reference';
import { OWNER_RANK_REFERENCE, ownerContestVisible } from "./owner-rank-reference";

/** Matches the admin has credited to the signed-in user, shaped as completed MatchCards. */
export const myWinsQuery = queryOptions({
  queryKey: ["my-wins"],
  staleTime: 30_000,
  refetchInterval: 30_000,
  queryFn: async (): Promise<Match[]> => {
    const { data: { session } } = await supabase.auth.getSession();
      const u = { user: session?.user ?? null };
    if (!u.user) return [];
    const userId = u.user.id;
    const { data, error } = await supabase.from("match_wins").select("id, match, amount, teams, contests").eq("user_id", userId).order("created_at", { ascending: false }).limit(50);
    if (error) throw error;
    const cards = (data ?? []).map((w) => {
      const m = w.match as unknown as Match;
      return {
        ...m,
        providerId: m.providerId || m.id,
        id: `win-${w.id}`,
        footer: `${w.teams} Team${w.teams === 1 ? "" : "s"} · ${w.contests} Contest${w.contests === 1 ? "" : "s"}`,
        won: Number(w.amount) > 0 ? formatINR(Number(w.amount)) : undefined,
      };
    });
    if (userId === OWNER_RANK_REFERENCE.ownerId) {
      const { data: selected, error: selectedError } = await supabase.from("match_contests").select("*").in("id", [ADKRDV02_OWNER.id, ENGAUS02_OWNER.id, MRWBHW01_OWNER.id, ...ENGAUS27_IDS, SLINDA27_OWNER.id, ASWSTW26_OWNER.id, MRWBHW25_OWNER.id, GGMIE24_OWNER.id, ENGAUS24_OWNER.id, DVSW24_OWNER.id, PAKWSLW23_OWNER.id, INDAPKS23_OWNER.id, BHWASW22_OWNER.id, DVMIE22_OWNER.id, AUSENG21_OWNER.id, SSWPSW21_OWNER.id, ASWMRW20.ownerContestId, UTTEME19_OWNER.id, HBWPSW19_OWNER.id, HBWSTW21_OWNER.id, UABUTT18_OWNER.id, OWNER_RANK_REFERENCE.id, LUM_REFERENCE.id, EMB_REFERENCE.id, AJM_REFERENCE.id, IND_ODI_REFERENCE.id, STW_REFERENCE.id, ABD_REFERENCE.id, MRW_REFERENCE.id, OWNER_INDNZ_REFERENCE.id, BHW_REFERENCE.id, SSW_REFERENCE.id, YLS_REFERENCE.id, PKA_REFERENCE.id, CWR_REFERENCE.id, ABA_REFERENCE.id, UTT_REFERENCE.id, HAW_REFERENCE.id, UTY_REFERENCE.id, UAB_REFERENCE.id, PSW_REFERENCE.id, RDC_REFERENCE.id, ABAYLS_REFERENCE.id, NZIND13_REFERENCE.id]);
      if (selectedError) throw selectedError;
      const joined = myContestCards((selected ?? []) as unknown as Contest[], userId);
      const reference = joined;
      if (reference.length) return capOwnerOldWins([...cards.filter((m) => ownerContestVisible({ id: m.id, match: m }, userId)), ...reference].sort(byRecent));
      return capOwnerOldWins(cards.sort(byRecent));
    }
    return cards.sort(byRecent);
  },
});
