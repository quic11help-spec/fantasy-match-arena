import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { canReadPrivateContest } from "./contest-privacy";
import { selectedWinning, payoutDistribution, type WinningSelection } from "./winning-calculator";
import { inrLabel } from "./prize-breakup";
import type { Contest } from "./contest-model";
import { ownerContestVisible } from "./owner-rank-reference";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { saveDistributionBatch } from "./contest-persistence";

type AdminContext = { supabase: SupabaseClient<Database>; userId: string };
async function checkAdmin(context: AdminContext) {
  const { data, error } = await context.supabase.rpc("has_role", {
    _user_id: context.userId,
    _role: "admin",
  });
  if (error || !data) throw new Error("Admin access required");
}

export const winningSetup = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await checkAdmin(context);
    const [{ data: rows, error }, { data: users, error: userError }] = await Promise.all([
      context.supabase
        .from("match_contests")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100),
      context.supabase.from("profiles").select("id,short_id,username").order("short_id"),
    ]);
    if (error || userError) throw new Error("Could not load winning setup");
    return {
      contests: (
        (rows ?? []).filter((r) => canReadPrivateContest(r, context.userId)) as unknown as Contest[]
      ).filter((r) => ownerContestVisible(r, context.userId)),
      users: (users ?? []) as { id: string; short_id: number; username: string | null }[],
    };
  });

type WinningInput = { shortId: number; selections: WinningSelection[] };
function validateInput(d: WinningInput) {
  if (
    !Number.isSafeInteger(d.shortId) ||
    d.shortId < 1 ||
    !Array.isArray(d.selections) ||
    d.selections.length < 1 ||
    d.selections.length > 20 ||
    JSON.stringify(d).length > 50000
  )
    throw new Error("Select a user and 1–20 contests");
  d.selections.forEach((s) => {
    if (!s.contestId || !Array.isArray(s.entryIds)) throw new Error("Select entered teams");
    payoutDistribution(s.config);
  });
  return d;
}

async function calculate(context: AdminContext, data: WinningInput, fresh: boolean) {
  await checkAdmin(context);
  const { data: user, error: userError } = await context.supabase
    .from("profiles")
    .select("id,username")
    .eq("short_id", data.shortId)
    .single();
  if (userError || !user) throw new Error("User not found");
  const { data: rows, error } = await context.supabase
    .from("match_contests")
    .select("*")
    .in(
      "id",
      data.selections.map((s) => s.contestId),
    );
  if (error || !rows) throw new Error("Could not load contests");
  const contests = (
    rows.filter((r) => canReadPrivateContest(r, context.userId)) as unknown as Contest[]
  ).filter((r) => ownerContestVisible(r, context.userId));
  if (new Set(contests.map((c) => c.provider_id)).size !== 1)
    throw new Error("Choose contests from the same match");
  const calculation = selectedWinning(contests, data.selections, user.id);
  if (fresh) {
    const provider = contests[0]?.provider_id;
    const key = process.env["CRICKETDATA_API_KEY"];
    if (!provider || !key) throw new Error("Cricket points service unavailable");
    const infoResponse = await fetch(
      `https://api.cricapi.com/v1/match_info?apikey=${key}&id=${encodeURIComponent(provider)}`,
      { signal: AbortSignal.timeout(15000) },
    );
    const info = (await infoResponse.json()) as {
      status?: string;
      data?: { matchEnded?: boolean; matchStarted?: boolean; status?: string };
    };
    const { isEnded } = await import("./cricket.functions");
    if (!infoResponse.ok || info.status !== "success" || !info.data || !isEnded(info.data))
      throw new Error("API has not confirmed this completed match");
    const { fetchDream11Points } = await import("./dream11-points");
    const live = await fetchDream11Points(key, provider, 0);
    if (!live.length) throw new Error("Real API points are unavailable");
    const scores = new Map(live.map((s) => [s.name, s.pts]));
    for (const contest of contests) {
      if (contest.final_snapshot?.points.some((s) => scores.get(s.name) !== s.pts))
        throw new Error(
          "API points differ from the saved final snapshot; review final points before awarding",
        );
    }
  }
  const versions = new Map(rows.map((row) => [row.id, row.updated_at]));
  return {
    ...calculation,
    username: user.username,
    match: contests[0]?.match,
    providerId: contests[0]?.provider_id,
    details: calculation.details.map((detail) => ({
      ...detail,
      expectedUpdatedAt: versions.get(detail.contestId),
    })),
  };
}

export const previewWinning = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(validateInput)
  .handler(async ({ data, context }) => calculate(context, data, true));

export const saveWinningDistribution = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(validateInput)
  .handler(async ({ data, context }) => {
    const result = await calculate(context, data, true);
    // Gather optimistic versions before one all-or-none transaction; never write wallets here.
    const updates = result.details.map((detail) => {
      if (!detail.expectedUpdatedAt) throw new Error("Final contest unavailable");
      return {
        id: detail.contestId,
        expectedUpdatedAt: detail.expectedUpdatedAt,
        config: detail.config,
        prize: inrLabel(detail.pool),
        totalSpots: detail.config.totalTeams,
        results: detail.results,
      };
    });
    await saveDistributionBatch(updates, (batch) =>
      context.supabase.rpc("save_contest_distributions", { _updates: batch as never }),
    );
    return result;
  });

export const creditWinning = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(validateInput)
  .handler(async ({ data, context }) => {
    const result = await calculate(context, data, true);
    if (!result.canCredit || !result.match || !result.providerId)
      throw new Error("Private or simulated contests cannot credit real wallet winnings");
    // All user entries in every real contest of this match must be included, so a subset cannot erase a previous award.
    const { data: all, error: readError } = await context.supabase
      .from("match_contests")
      .select("*")
      .eq("provider_id", result.providerId)
      .eq("private_testing", false);
    if (readError) throw new Error("Could not verify all match entries");
    const { data: user } = await context.supabase
      .from("profiles")
      .select("id")
      .eq("short_id", data.shortId)
      .single();
    if (!user) throw new Error("User not found");
    for (const contest of (all ?? []) as unknown as Contest[]) {
      const own = contest.entries.filter((e) => e.userId === user.id);
      if (!own.length) continue;
      const selection = data.selections.find((s) => s.contestId === contest.id);
      if (
        !selection ||
        selection.entryIds.length !== own.length ||
        own.some((e) => !selection.entryIds.includes(e.id)) ||
        JSON.stringify(contest.payout_config) !== JSON.stringify(selection.config)
      )
        throw new Error(
          "Save distribution and include all this user's match entries before crediting",
        );
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: username, error } = await supabaseAdmin.rpc("admin_credit_calculated_match", {
      _actor: context.userId,
      _short_id: data.shortId,
      _match: {
        ...result.match,
        providerId: result.providerId,
        awardDetails: result.details.map((d) => ({
          contestId: d.contestId,
          rows: d.rows,
          config: d.config,
        })),
      } as never,
      _amount: result.amount,
      _teams: result.teams,
      _contests: result.contests,
    });
    if (error) throw new Error(error.message);
    return { username, amount: result.amount };
  });
