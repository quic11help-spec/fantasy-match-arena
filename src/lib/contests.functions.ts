import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  validateEntry,
  resultsFor,
  validDreamTeam,
  type Contest,
  type ContestEntry,
  type PlayerScore,
} from "./contest-model";
import type { Match } from "@/components/come/MatchCard";
import { canReadPrivateContest } from "./contest-privacy";
import { fetchDream11Points } from "./dream11-points";
import { buildPrivateMega } from "./private-mega";
import { megaRupees } from "./prize-breakup";
import { renameReferenceTeams } from './reference-team-identity';
import { completedMatch, type FinalMatchInfo } from "./completed-match";
import { upcomingField } from "./upcoming-field";
import { ownerContestVisible } from "./owner-rank-reference";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { completionCandidates } from "./contest-candidates";
import { preserveFinalResult } from "./contest-persistence";

/** Explicit owner-admin private preview generation; never run while a page loads. */
export const fillHomeContest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { matchKey: string; match: Match }) => {
    if (!d.matchKey || !d.match?.a?.code || !d.match?.b?.code || JSON.stringify(d).length > 12000)
      throw new Error("Invalid match");
    return d;
  })
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Admin access required");
    const { data: rows, error } = await context.supabase
      .from("match_contests")
      .select("*")
      .eq("match_key", data.matchKey)
      .eq("private_owner_id", context.userId)
      .eq("private_testing", true)
      .order("created_at", { ascending: false });
    if (error) throw new Error("Could not load contest");
    const existing = rows?.[0];
    if (existing?.finalized_at) return { id: existing.id, state: "preserved" };
    const contest = existing as unknown as Contest | undefined;
    const provider =
      contest?.provider_id ||
      data.match.providerId ||
      (/^[0-9a-f-]{30,}$/i.test(data.match.id) ? data.match.id : "");
    if (!provider) throw new Error("API match abhi available nahi hai");
    const { getMatchSquad, getMatchPoints } = await import("./cricket.functions");
    const [scores, squad] = await Promise.all([
      getMatchPoints({ data: { id: provider } }),
      getMatchSquad({ data: { id: provider, shorts: [data.match.a.code, data.match.b.code], start: data.match.start ?? 0 } }),
    ]);
    if (!scores.length) throw new Error("Confirmed player points aane par contest bharega");
    const saved = contest?.entries ?? [];
    const owned = saved.filter((e) => !/^mega-/.test(e.id));
    const playerMap = new Map(squad.map((p) => [p.name, p]));
    saved
      .flatMap((e) => e.players)
      .forEach((p) => {
        const api = playerMap.get(p.name);
        playerMap.set(p.name, {
          ...p,
          ...api,
          role: p.role ?? api?.role,
          side: p.side ?? api?.side,
        } as typeof p);
      });
    const pool = [...playerMap.values()].filter((p) =>
      scores.some((s) => s.name === p.name && Number.isFinite(s.pts)),
    );
    const capacity =
      contest?.payout_config?.totalTeams ??
      (contest && contest.total_spots > saved.length ? contest.total_spots : 600000);
    const prize = contest?.prize || data.match.prize || "";
    const config = {
      ...(contest?.payout_config ?? {
        totalTeams: capacity,
        poolPercent: 80,
        ...(megaRupees(prize) > 0 ? { fixedPool: megaRupees(prize) } : {}),
      }),
      totalTeams: capacity,
      entryFee: 49,
    };
    const preview = buildPrivateMega(
      owned,
      pool,
      scores,
      capacity,
      200,
      undefined,
      config,
      200,
      30,
      pool.some((p) => !p.side) ? owned : [],
    );
    const entryIds = new Set(preview.entries.map((e) => e.id));
    const weights = Object.fromEntries(
      Object.entries(preview.fieldWeights).filter(([id]) => entryIds.has(id)),
    );
    const row = {
      match_key: data.matchKey,
      match: data.match as never,
      provider_id: provider,
      title: "Guaranteed",
      prize: prize && prize !== "soon" ? prize : preview.prize,
      entry_fee: 49,
      total_spots: capacity,
      entries: preview.entries as never,
      payout_config: { ...config, privateFieldWeights: weights } as never,
      private_testing: true,
      private_owner_id: context.userId,
      updated_at: new Date().toISOString(),
    };
    const result = existing
      ? await context.supabase
          .from("match_contests")
          .update(row)
          .eq("id", existing.id)
          .eq("updated_at", existing.updated_at)
          .select("id")
          .maybeSingle()
      : await context.supabase.from("match_contests").insert(row).select("id").single();
    if (result.error || !result.data) throw new Error("Contest changed. Refresh and try again");
    return { id: result.data.id, state: "filled" };
  });

export const saveContestNames = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { id: string; edits: { entryId: string; username: string }[] }) => {
    if (!d.id || !Array.isArray(d.edits) || JSON.stringify(d).length > 50000)
      throw new Error("Invalid username edits");
    return d;
  })
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Admin access required");
    const { data: row, error } = await context.supabase
      .from("match_contests")
      .select("*")
      .eq("id", data.id)
      .single();
    if (error || !row || !row.private_testing || row.private_owner_id !== context.userId)
      throw new Error("Select your own preview contest");
    const entries = renameReferenceTeams(row as unknown as Contest, data.edits);
    const result = await context.supabase
      .from("match_contests")
      .update({ entries: entries as never, updated_at: new Date().toISOString() })
      .eq("id", data.id)
      .eq("updated_at", row.updated_at)
      .select("id")
      .maybeSingle();
    if (result.error || !result.data) throw new Error("Contest changed. Refresh and try again");
    return { ok: true };
  });

type TeamEdit =
  | {
      id: string;
      action: "add";
      userId?: string;
      user: string;
      count: number;
      from: number;
      to: number;
    }
  | { id: string; action: "remove"; entryId: string };
/** Owner-admin private test: add teams at a chosen rank/winning band (points from final API snapshot) or remove one. Never touches wallets. */
export const editTestTeams = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: TeamEdit) => {
    if (!d?.id || (d.action !== "add" && d.action !== "remove") || JSON.stringify(d).length > 2000)
      throw new Error("Invalid team change");
    return d;
  })
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Admin access required");
    const { data: row, error } = await context.supabase
      .from("match_contests")
      .select("*")
      .eq("id", data.id)
      .single();
    if (error || !row || !row.private_testing || row.private_owner_id !== context.userId)
      throw new Error("Select your own preview contest");
    const contest = row as unknown as Contest;
    const { placeTeams, removeTeam } = await import("./test-placement");
    let next: Contest;
    if (data.action === "add") {
      let user = data.user;
      if (data.userId) {
        const { data: profile } = await context.supabase
          .from("profiles")
          .select("id, username, short_id")
          .eq("id", data.userId)
          .maybeSingle();
        if (!profile) throw new Error("User not found");
        user = data.user?.trim() || profile.username || `User${profile.short_id}`;
      }
      next = placeTeams(contest, {
        userId: data.userId,
        user,
        count: data.count,
        from: data.from,
        to: data.to,
      });
    } else next = removeTeam(contest, data.entryId);
    const result = await context.supabase
      .from("match_contests")
      .update({
        entries: next.entries as never,
        total_spots: next.total_spots,
        final_snapshot: next.final_snapshot as never,
        updated_at: new Date().toISOString(),
      })
      .eq("id", data.id)
      .eq("updated_at", row.updated_at)
      .select("id")
      .maybeSingle();
    if (result.error || !result.data) throw new Error("Contest changed. Refresh and try again");
    return { ok: true };
  });

export const getContests = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .validator((d: { matchKey?: string; id?: string }) => d)
  .handler(async ({ data, context }): Promise<Contest[]> => {
    let query = context.supabase.from("match_contests").select("*");
    if (data.id) query = query.eq("id", data.id);
    else if (data.matchKey) query = query.eq("match_key", data.matchKey);
    else return [];
    const { data: rows, error } = await query.order("created_at", { ascending: false });
    if (error) throw new Error("Could not load contests");
    return (
      (rows ?? []).filter((row) =>
        canReadPrivateContest(row, context.userId),
      ) as unknown as Contest[]
    ).filter((row) => ownerContestVisible(row, context.userId));
  });

export const saveContest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(
    (d: {
      id?: string;
      matchKey: string;
      match: Match;
      providerId?: string;
      title: string;
      prize: string;
      fee: number;
      entries: ContestEntry[];
      fieldSize?: number;
    }) => {
      if (
        !d.matchKey ||
        !d.match?.a?.code ||
        !d.match?.b?.code ||
        !Number.isFinite(d.fee) ||
        d.fee < 0 ||
        JSON.stringify(d).length > 500000
      )
        throw new Error("Invalid contest");
      d.entries.forEach(validateEntry);
      if (new Set(d.entries.map((e) => e.id)).size !== d.entries.length)
        throw new Error("Duplicate team IDs");
      if (
        d.fieldSize !== undefined &&
        (!Number.isSafeInteger(d.fieldSize) ||
          d.fieldSize < d.entries.length ||
          d.fieldSize > 10000000)
      )
        throw new Error("Invalid testing field size");
      return d;
    },
  )
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Admin access required");
    const field = data.fieldSize
      ? upcomingField(
          data.entries.filter((e) => !e.id.startsWith("mega-")),
          data.fieldSize,
        )
      : null;
    const row = {
      match_key: data.matchKey,
      match: data.match as never,
      provider_id: data.providerId || null,
      title: data.title,
      prize: data.prize,
      entry_fee: data.fee,
      total_spots: data.fieldSize ?? data.entries.length,
      entries: (field?.entries ?? data.entries) as never,
      ...(field
        ? {
            payout_config: {
              totalTeams: data.fieldSize,
              entryFee: data.fee,
              poolPercent: 80,
              ...(megaRupees(data.prize) > 0 ? { fixedPool: megaRupees(data.prize) } : {}),
              privateFieldWeights: field.weights,
            } as never,
          }
        : {}),
      private_testing: true,
      private_owner_id: context.userId,
      updated_at: new Date().toISOString(),
    };
    if (data.id) {
      const { data: existing, error } = await context.supabase
        .from("match_contests")
        .select("finalized_at, private_testing")
        .eq("id", data.id)
        .single();
      if (error || existing?.finalized_at || !existing?.private_testing)
        throw new Error("Final or public contests cannot be edited here");
    }
    const result = data.id
      ? await context.supabase
          .from("match_contests")
          .update(row)
          .eq("id", data.id)
          .select("id")
          .single()
      : await context.supabase.from("match_contests").insert(row).select("id").single();
    if (result.error) throw new Error("Could not save contest");
    return { id: result.data?.id ?? "" };
  });

type Db = SupabaseClient<Database>;
/** Freezes final API points + results for one contest; only after the provider confirms the match ended. */
async function finalizeRow(
  db: Db,
  row: Record<string, unknown>,
  key: string,
  dreamPlayerIds?: string[],
) {
  const contest = row as unknown as Contest;
  if (!contest.provider_id) throw new Error("Provider match ID required for final results");
  type Info = FinalMatchInfo & { matchEnded?: boolean; matchStarted?: boolean; status?: string };
  const info = (await fetch(
    `https://api.cricapi.com/v1/match_info?apikey=${key}&id=${encodeURIComponent(contest.provider_id)}`,
  )
    .then((r) => r.json())
    .catch(() => null)) as { status?: string; data?: Info } | null;
  const { isEnded, primeMatch } = await import("./cricket.functions");
  let finalInfo: Info | null = info?.status === "success" && info.data ? info.data : null;
  // Main provider unavailable (e.g. daily hit limit): a known fixture's backup source can confirm the result.
  if (!finalInfo) {
    const [{ cricbuzzIds }, { cricbuzzFinalInfo, resolveCricbuzzId }] = await Promise.all([
      import("./dream11-points"),
      import("./cricbuzz"),
    ]);
    // Unmapped fixtures: find the same match on the backup source by teams + start, so no match stays In Review.
    const m = contest.match;
    const cb = cricbuzzIds[contest.provider_id]
      ?? (m?.a?.name && m?.b?.name ? await resolveCricbuzzId(contest.provider_id, [m.a.name, m.b.name], [m.a.code, m.b.code], m.start ? new Date(m.start).toISOString().replace(/\.\d+Z$/, "") : undefined).catch(() => null) : null);
    finalInfo = cb ? await cricbuzzFinalInfo(cb) : null;
    await primeMatch(contest.provider_id);
  }
  if (!finalInfo || !isEnded(finalInfo))
    throw new Error("Provider has not confirmed match completion");
  const scores: PlayerScore[] = await fetchDream11Points(key, contest.provider_id, 0);
  if (!scores.length) throw new Error("Final player points unavailable");
  let results = resultsFor(contest.entries, scores);
  if (!results.length || results.some((r) => r.points === null))
    throw new Error("Final points are missing for one or more selected players");
  const dreamIds = dreamPlayerIds ?? [];
  if (dreamIds.length) {
    const players = [
      ...new Map(contest.entries.flatMap((e) => e.players).map((p) => [p.id, p])).values(),
    ].filter((p) => dreamIds.includes(p.id));
    if (!validDreamTeam(players))
      throw new Error("Dream Team composition is incomplete or invalid");
  }
  const capturedAt = new Date().toISOString();
  const pool = [
    ...new Map(contest.entries.flatMap((entry) => entry.players).map((p) => [p.id, p])).values(),
  ];
  const config = contest.payout_config ?? {
    totalTeams: Math.max(
      contest.entries.length,
      Math.ceil(megaRupees(contest.prize) / (Math.max(1, contest.entry_fee) * 0.8)),
    ),
    entryFee: contest.entry_fee,
    poolPercent: 80,
    fixedPool: megaRupees(contest.prize),
  };
  const weights = config.privateFieldWeights;
  if (weights) {
    const { contestResults } = await import("./contest-model");
    const { liveContestResults } = await import("./live-results");
    const { payoutDistribution } = await import("./winning-calculator");
    results = liveContestResults(contest, scores, payoutDistribution(config).tiers);
    if (contestResults(contest, scores).some((r) => r.rank === null))
      throw new Error("Private field is incomplete");
  }
  const preview =
    !weights &&
    contest.private_testing &&
    contest.entry_fee > 0 &&
    config.totalTeams > contest.entries.length
      ? buildPrivateMega(contest.entries, pool, scores, config.totalTeams, 200, undefined, config)
      : null;
  if (preview) results = preview.results;
  else if (!weights) {
    // Real contests: pay the configured prize ladder by API rank, splitting tied positions.
    const { liveContestResults } = await import("./live-results");
    const { payoutDistribution } = await import("./winning-calculator");
    results = liveContestResults(
      { ...contest, final_snapshot: null } as Contest,
      scores,
      payoutDistribution(config).tiers,
    );
  }
  const weightedCounts = new Map<number, number>();
  if (weights)
    results.forEach((r) => {
      if (r.points !== null)
        weightedCounts.set(
          r.points,
          (weightedCounts.get(r.points) ?? 0) + (weights[r.entryId] ?? 0),
        );
    });
  const simulation =
    preview?.simulation ??
    (weights
      ? {
          fieldSize: config.totalTeams,
          visibleSize: contest.entries.length,
          scoreCounts: [...weightedCounts],
        }
      : undefined);
  await preserveFinalResult(() =>
    db
      .from("match_contests")
      .update({
        match: completedMatch(contest.match, finalInfo) as never,
        updated_at: capturedAt,
        ...(preview
          ? {
              entries: preview.entries as never,
              prize: preview.prize,
              total_spots: config.totalTeams,
              payout_config: config as never,
            }
          : {}),
        final_snapshot: {
          points: scores,
          results,
          dreamPlayerIds: dreamIds,
          capturedAt,
          ...(simulation ? { simulation } : {}),
        } as never,
        finalized_at: capturedAt,
        settlement_pending: true,
      })
      .eq("id", contest.id)
      .eq("updated_at", String(row["updated_at"]))
      .is("finalized_at", null)
      .select("id")
      .maybeSingle(),
  );
  await creditMatchWinnings(contest.provider_id);
}

/** Credits each placed user's total final winning for a provider match to their wallet; repeat calls replace, never double. */
async function creditMatchWinnings(providerId: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const result = await supabaseAdmin.rpc("reconcile_frozen_match", { _provider: providerId });
  if (result.error) throw new Error("Winning reconciliation is pending. Please retry.");
}

export const finalizeContest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { id: string; dreamPlayerIds?: string[] }) => d)
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Admin access required");
    const { data: row, error } = await context.supabase
      .from("match_contests")
      .select("*")
      .eq("id", data.id)
      .single();
    if (error || !row) throw new Error("Contest unavailable");
    if (row.finalized_at) {
      if (row.settlement_pending && row.provider_id) await creditMatchWinnings(row.provider_id);
      return { ok: true };
    }
    const key = process.env["CRICKETDATA_API_KEY"];
    if (!key) throw new Error("Cricket service unavailable");
    await finalizeRow(context.supabase, row, key, data.dreamPlayerIds);
    return { ok: true };
  });

/**
 * Automatic completion: any signed-in user may trigger it, but it only freezes contests whose provider
 * confirms matchEnded, using API points alone, then retries frozen real-entry settlement.
 * Synthetic mega entries never enter wallet settlement.
 */
export const autoFinalizeEnded = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async () => runAutoFinalize());

/** RDC–YLS 13 Nov (account 9284762590): when the provider confirms the match ended, freeze the #1 board in Completed and credit the rank-1 winning once (RPC replaces any earlier credit for this match). */
async function finalizeRdcYls13(db: Db, key: string) {
  const { RDCYLS13_LIVE, rdcyls13Entries, rdcyls13Results } = await import("./rdcyls13-live-reference");
  const { data: row } = await db.from("match_contests").select("*").eq("id", RDCYLS13_LIVE.id).maybeSingle();
  if (!row || row.finalized_at) return false;
  const info = (await fetch(`https://api.cricapi.com/v1/match_info?apikey=${key}&id=${RDCYLS13_LIVE.providerId}`)
    .then((r) => r.json()).catch(() => null)) as { status?: string; data?: FinalMatchInfo } | null;
  const { isEnded } = await import("./cricket.functions");
  if (info?.status !== "success" || !info.data || !isEnded(info.data as never)) return false;
  const entries = rdcyls13Entries();
  const results = rdcyls13Results({ id: RDCYLS13_LIVE.id }, [], Number.MAX_SAFE_INTEGER);
  const match = { ...(row.match as Record<string, unknown>), status: "completed", score: (info.data as { score?: unknown }).score ?? (row.match as Record<string, unknown>)["score"] };
  const capturedAt = new Date().toISOString();
  const up = await db.from("match_contests").update({
    entries: entries as never, match: match as never, finalized_at: capturedAt,
    final_snapshot: { points: [], results, dreamPlayerIds: [], capturedAt } as never,
  }).eq("id", RDCYLS13_LIVE.id).is("finalized_at", null);
  if (up.error) throw new Error("Could not finalize RDC–YLS");
  const { data: profile } = await db.from("profiles").select("short_id").eq("id", RDCYLS13_LIVE.viewerId).single();
  if (!profile) throw new Error("User not found");
  const { error } = await db.rpc("admin_credit_calculated_match", {
    _actor: row.private_owner_id as string, _short_id: profile.short_id,
    _match: { ...match, providerId: RDCYLS13_LIVE.providerId } as never,
    _amount: results[0]!.payout ?? 0, _teams: 1, _contests: 1,
  });
  if (error) throw new Error(error.message);
  return true;
}

/** UTT–YLS 15 Nov (account 7489054877): when the provider confirms the match ended, freeze the #1 board in Completed and credit the rank-1 winning once (RPC replaces any earlier credit for this match). */
async function finalizeUttYls15(db: Db, key: string) {
  const { UTTYLS15_LIVE, uttyls15Entries, uttyls15Results } = await import("./uttyls15-live-reference");
  const { data: row } = await db.from("match_contests").select("*").eq("id", UTTYLS15_LIVE.id).maybeSingle();
  if (!row || row.finalized_at) return false;
  let info = (await fetch(`https://api.cricapi.com/v1/match_info?apikey=${key}&id=${UTTYLS15_LIVE.providerId}`)
    .then((r) => r.json()).catch(() => null)) as { status?: string; data?: FinalMatchInfo } | null;
  const { isEnded } = await import("./cricket.functions");
  let ended: FinalMatchInfo | null = info?.status === "success" && info.data ? info.data : null;
  // Main provider blocked/limited: the backup source confirms the result for this known fixture.
  if (!ended || !isEnded(ended as never)) {
    const [{ cricbuzzIds }, { cricbuzzFinalInfo }] = await Promise.all([import("./dream11-points"), import("./cricbuzz")]);
    const cb = cricbuzzIds[UTTYLS15_LIVE.providerId];
    const backup = cb ? await cricbuzzFinalInfo(cb) : null;
    if (backup && isEnded(backup as never)) ended = backup as never;
  }
  if (!ended || !isEnded(ended as never)) return false;
  info = { status: "success", data: ended };
  const entries = uttyls15Entries();
  const results = uttyls15Results({ id: UTTYLS15_LIVE.id }, [], Number.MAX_SAFE_INTEGER);
  const match = { ...(row.match as Record<string, unknown>), status: "completed", score: (info.data as { score?: unknown }).score ?? (row.match as Record<string, unknown>)["score"] };
  const capturedAt = new Date().toISOString();
  const up = await db.from("match_contests").update({
    entries: entries as never, match: match as never, finalized_at: capturedAt,
    final_snapshot: { points: [], results, dreamPlayerIds: [], capturedAt } as never,
  }).eq("id", UTTYLS15_LIVE.id).is("finalized_at", null);
  if (up.error) throw new Error("Could not finalize UTT–YLS");
  const { data: profile } = await db.from("profiles").select("short_id").eq("id", UTTYLS15_LIVE.viewerId).single();
  if (!profile) throw new Error("User not found");
  const { error } = await db.rpc("admin_credit_calculated_match", {
    _actor: row.private_owner_id as string, _short_id: profile.short_id,
    _match: { ...match, providerId: UTTYLS15_LIVE.providerId } as never,
    _amount: results[0]!.payout ?? 0, _teams: 1, _contests: 1,
  });
  if (error) throw new Error(error.message);
  return true;
}

/** PS-W vs BH-W 3 Dec (account 8760992146): auto-completes when provider confirms matchEnded, freezing API points + #1 board in Completed without wallet credit. */
async function finalizePrswBhw03(db: Db, key: string) {
  const { PRSWBHW03_LIVE, PRSWBHW03_TIERS, prswBhw03Entries, prswBhw03Results } = await import("./prswbhw03-live-reference");
  const { data: row } = await db.from("match_contests").select("*").eq("id", PRSWBHW03_LIVE.id).maybeSingle();
  if (!row || row.finalized_at) return false;
  const info = (await fetch(`https://api.cricapi.com/v1/match_info?apikey=${key}&id=${PRSWBHW03_LIVE.providerId}`)
    .then((r) => r.json()).catch(() => null)) as { status?: string; data?: FinalMatchInfo } | null;
  const { isEnded } = await import("./cricket.functions");
  let ended: FinalMatchInfo | null = info?.status === "success" && info.data ? info.data : null;
  if (!ended || !isEnded(ended as never)) {
    const { cricbuzzFinalInfo, resolveCricbuzzId } = await import("./cricbuzz");
    const cb = await resolveCricbuzzId(PRSWBHW03_LIVE.providerId, ["Perth Scorchers Women", "Brisbane Heat Women"], ["PS-W", "BH-W"], "2026-12-03T08:00:00Z");
    const backup = cb ? await cricbuzzFinalInfo(cb) : null;
    if (backup && isEnded(backup as never)) ended = backup as never;
  }
  if (!ended || !isEnded(ended as never)) return false;
  const points = await fetchDream11Points(PRSWBHW03_LIVE.providerId, key).catch(() => [] as PlayerScore[]);
  const entries = prswBhw03Entries();
  const results = prswBhw03Results({ id: PRSWBHW03_LIVE.id }, [], points, Number.MAX_SAFE_INTEGER);
  const { autoDreamTeam } = await import("./contest-model");
  const dreamPlayerIds = points.length ? autoDreamTeam(entries, points) : [];
  const match = completedMatch(row.match as unknown as Match, ended);
  const capturedAt = new Date().toISOString();
  const up = await db.from("match_contests").update({
    entries: entries as never,
    match: match as never,
    payout_config: { totalTeams: PRSWBHW03_LIVE.spots, entryFee: 49, fixedTiers: PRSWBHW03_TIERS } as never,
    finalized_at: capturedAt,
    final_snapshot: { points, results, dreamPlayerIds, capturedAt } as never,
  }).eq("id", PRSWBHW03_LIVE.id).is("finalized_at", null);
  if (up.error) throw new Error("Could not finalize PS-W vs BH-W");
  return true;
}

/** Shared by the signed-in trigger and the scheduled job: freezes every ended contest and retries pending settlement. */
export async function runAutoFinalize() {
    const key = process.env["CRICKETDATA_API_KEY"];
    if (!key) return { finalized: 0 };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const retry = await supabaseAdmin
      .from("match_contests")
      .select("provider_id")
      .eq("settlement_pending", true)
      .not("finalized_at", "is", null)
      .order("updated_at")
      .limit(40);
    if (retry.error) throw new Error("Could not load pending winnings");
    let failures = 0;
    for (const provider of new Set((retry.data ?? []).map((r) => r.provider_id))) {
      if (!provider) continue;
      try {
        await creditMatchWinnings(provider);
      } catch {
        failures += 1;
      }
    }
    const pending = await completionCandidates(async (cursor, size) => {
      let query = supabaseAdmin
        .from("match_contests")
        .select("id,created_at,entries,match")
        .is("finalized_at", null)
        .not("provider_id", "is", null)
        .neq("entries", "[]");
      if (cursor)
        query = query.or(
          `created_at.lt.${cursor.createdAt},and(created_at.eq.${cursor.createdAt},id.lt.${cursor.id})`,
        );
      const page = await query
        .order("created_at", { ascending: false })
        .order("id", { ascending: false })
        .limit(size);
      if (page.error) throw new Error("Could not load completion candidates");
      return page.data ?? [];
    }, Date.now());
    let finalized = 0;
    try {
      if (await finalizeRdcYls13(supabaseAdmin, key)) finalized += 1;
    } catch {
      failures += 1;
    }
    try {
      if (await finalizeUttYls15(supabaseAdmin, key)) finalized += 1;
    } catch {
      failures += 1;
    }
    try {
      if (await finalizePrswBhw03(supabaseAdmin, key)) finalized += 1;
    } catch {
      failures += 1;
    }
    for (const r of pending) {
      const fresh = await supabaseAdmin
        .from("match_contests")
        .select("*")
        .eq("id", r.id)
        .maybeSingle();
      if (fresh.error) {
        failures += 1;
        continue;
      }
      if (!fresh.data || fresh.data.finalized_at) continue;
      try {
        await finalizeRow(supabaseAdmin, fresh.data, key);
        finalized += 1;
      } catch {
        failures += 1; /* provider incomplete or retryable persistence/credit failure */
      }
    }
    return { finalized, pending: failures };
}

/**
 * Owner-admin: credit a placed user's total winning for one match to their balance (and Home winning card).
 * Amount is recalculated server-side from saved final results; repeating replaces the earlier credit for that match.
 */
export const creditPlacedWinning = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { id: string; userId: string }) => {
    if (!d?.id || !d?.userId) throw new Error("Invalid request");
    return { id: String(d.id), userId: String(d.userId) };
  })
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Admin access required");
    const { data: row } = await context.supabase
      .from("match_contests")
      .select("*")
      .eq("id", data.id)
      .single();
    if (!row || row.private_owner_id !== context.userId || !row.finalized_at || !row.provider_id)
      throw new Error("Completed contest required");
    const { data: rows } = await context.supabase
      .from("match_contests")
      .select("*")
      .eq("provider_id", row.provider_id)
      .eq("private_owner_id", context.userId)
      .not("finalized_at", "is", null);
    let amount = 0,
      teams = 0,
      contests = 0;
    for (const c of (rows ?? []) as unknown as Contest[]) {
      const mine = c.entries.filter((e) => e.userId === data.userId);
      if (!mine.length) continue;
      contests += 1;
      teams += mine.length;
      amount += mine.reduce(
        (s, e) => s + (c.final_snapshot?.results.find((r) => r.entryId === e.id)?.payout ?? 0),
        0,
      );
    }
    if (!teams) throw new Error("Is user ki koi team nahi lagi");
    amount = Math.round(amount * 100) / 100;
    const { data: profile } = await context.supabase
      .from("profiles")
      .select("short_id")
      .eq("id", data.userId)
      .single();
    if (!profile) throw new Error("User not found");
    const match = row.match as unknown as Match;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: username, error } = await supabaseAdmin.rpc("admin_credit_calculated_match", {
      _actor: context.userId,
      _short_id: profile.short_id,
      _match: { ...match, providerId: row.provider_id } as never,
      _amount: amount,
      _teams: teams,
      _contests: contests,
    });
    if (error) throw new Error(error.message);
    return { username, amount };
  });
