import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { isValidPhone, phoneToEmail } from "./phone";
import { teamPoints } from "./team-scoring";
import type { LiveBoard } from "./live-demo";
import { z } from "zod";
import { bankFieldsSchema, completeBankSchema } from "./bank-form";
import { assertActiveAccount, cleanSuspensionReason } from "./account-safety";

type Ctx = { supabase: any; userId: string };

export const adminSaveLeaderboard = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { key: string; board: LiveBoard }) => {
    if (!d.key || d.key.length > 200 || JSON.stringify(d.board).length > 100000) throw new Error("Select a valid match");
    if ((d.board.rows ?? []).some((r) => teamPoints(r, [{ name: "validation", pts: 0 }]) === null)) throw new Error("Each team needs 11 distinct players and different captain and vice-captain");
    if (d.board.totalTeams && !/^[\d,]+$/.test(d.board.totalTeams)) throw new Error("Enter a valid total team count");
    return d;
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { data: settings, error: readError } = await context.supabase.from("app_settings").select("live_board").eq("id", 1).single();
    if (readError) throw new Error("Could not load leaderboard");
    const existing = (settings?.live_board ?? {}) as LiveBoard;
    const { matches: _matches, ...board } = data.board;
    const rows = (board.rows ?? []).map(({ pts: _pts, rank: _rank, win: _win, ...row }) => row);
    const { error } = await context.supabase.from("app_settings").update({ live_board: { ...existing, matches: { ...existing.matches, [data.key]: { ...board, rows } } }, updated_at: new Date().toISOString() }).eq("id", 1);
    if (error) throw new Error("Could not save leaderboard");
    return { ok: true };
  });

async function assertAdmin(context: Ctx) {
  await assertActiveAccount(context);
  const { data } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (!data) throw new Error("Only admins can do this");
}

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

async function createAccount(phone: string, password: string, balance = 0, username?: string, userCode?: string) {
  const db = await admin();
  const { data, error } = await db.auth.admin.createUser({
    email: phoneToEmail(phone),
    password,
    email_confirm: true,
  });
  if (error || !data.user) throw new Error(error?.message?.includes("already") ? "This number already exists" : error?.message ?? "Could not create user");
  const { error: pErr } = await db.from("profiles").insert({ id: data.user.id, phone, balance, withdrawable: 0, username: username?.trim().slice(0, 24) || `User${phone.slice(-6)}`, user_code: userCode?.trim().slice(0, 16) || null });
  if (pErr) throw new Error(pErr.message);
  return data.user.id;
}

export const adminCreateUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { phone: string; balance: number; username: string; userCode?: string }) => d)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    if (!isValidPhone(data.phone)) throw new Error("Enter a valid 10-digit mobile number");
    if (!data.username?.trim()) throw new Error("Enter a username");
    const bal = Number(data.balance) || 0;
    if (bal < 0) throw new Error("Balance cannot be negative");
    // Login is OTP-only; the password is a random unusable secret.
    await createAccount(data.phone, crypto.randomUUID() + crypto.randomUUID(), bal, data.username, data.userCode);
    return { ok: true };
  });

export const adminSetBalance = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { userId: string; balance: number; withdrawable: number }) => d)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const balance = Number(data.balance);
    const withdrawable = Number(data.withdrawable);
    if (!(balance >= 0) || !(withdrawable >= 0)) throw new Error("Enter a valid amount");
    if (withdrawable > balance) throw new Error("Withdrawable cannot be greater than balance");
    const db = await admin();
    const { error } = await db.from("profiles").update({ balance, withdrawable }).eq("id", data.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminDecide = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { id: string; approve: boolean; fee?: number | undefined; reason?: string | undefined; limit?: number | undefined; currentLimit?: number | undefined }) => d)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const db = await admin();
    const { error } = await db.rpc("admin_decide_tx", { _id: data.id, _approve: data.approve });
    if (error) throw new Error(error.message);
    const fee = Math.round(Number(data.fee ?? 0));
    if (!data.approve && fee > 0 && fee <= 100000) {
      const { data: t } = await db.from("transactions").select("kind, details").eq("id", data.id).single();
      if (t?.kind === "withdraw") {
        const details: Record<string, unknown> = { ...((t.details as Record<string, unknown>) ?? {}), fee };
        if (data.reason === "limit") {
          const limit = Math.round(Number(data.limit ?? 0));
          const currentLimit = Math.round(Number(data.currentLimit ?? 0));
          if (!(limit > 0)) throw new Error("Select a limit amount");
          if (!(currentLimit > 0) || currentLimit >= limit) throw new Error("Current limit must be below the new limit");
          details["reason"] = "limit";
          details["limit"] = limit;
          details["current_limit"] = currentLimit;
        }
        await db.from("transactions").update({ details: details as never }).eq("id", data.id);
      }
    }
    return { ok: true };
  });

export const requestDeposit = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { amount: number; method: string; utr: string; upi: string; ref?: string | undefined; aadhaar?: string | undefined}) => d)
  .handler(async ({ data, context }) => {
    await assertActiveAccount(context);
    const amount = Number(data.amount);
    const ref = data.ref ? String(data.ref).slice(0, 40) : undefined;
    if (ref) {
      const { data: w } = await context.supabase.from("transactions").select("kind, status, details").eq("id", ref).eq("user_id", context.userId).maybeSingle();
      const fee = Number((w?.details as { fee?: number } | null)?.fee ?? 0);
      if (!w || w.kind !== "withdraw" || w.status !== "rejected" || !(fee > 0) || fee !== amount) throw new Error("This fee request is not valid");
    } else if (!(amount >= 100 && amount <= 1000000)) throw new Error("Minimum deposit is ₹100");
    const aadhaar = data.aadhaar ? String(data.aadhaar).slice(0, 200) : undefined;
    if (ref && (!aadhaar || !aadhaar.startsWith(`${context.userId}/`))) throw new Error("Please upload your Aadhaar card photo");
    const utr = String(data.utr ?? "").trim();
    if (!/^\d{12}$/.test(utr)) throw new Error("Please enter the 12-digit UTR number");
    const upi = String(data.upi ?? "").slice(0, 60);
    const db = await admin();
    const { data: dup } = await db.from("transactions").select("id").eq("kind", "deposit").eq("details->>utr", utr).limit(1);
    if (dup && dup.length) throw new Error("This UTR has already been submitted");
    const { error } = await db.from("transactions").insert({ user_id: context.userId, kind: "deposit", amount, method: String(data.method).slice(0, 20), details: ref ? { utr, upi, ref, aadhaar } : { utr, upi } });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const requestWithdraw = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { amount: number; name: string; account: string; ifsc: string }) => bankFieldsSchema.extend({ amount: z.number().finite().min(110) }).refine(b => Boolean(b.name && b.account && b.ifsc), "Enter all bank details").parse(d))
  .handler(async ({ data, context }) => {
    await assertActiveAccount(context);
    const amount = Number(data.amount);
    const name = String(data.name ?? "").trim();
    const account = String(data.account ?? "").replace(/\s/g, "");
    const ifsc = String(data.ifsc ?? "").trim().toUpperCase();
    if (name.length < 1 || name.length > 60) throw new Error("Enter the account holder name");
    if (account.length > 30) throw new Error("Account number is too long");
    if (ifsc.length > 20) throw new Error("IFSC code is too long");
    if (!(amount >= 110)) throw new Error("Minimum withdrawal is ₹110");
    const db = await admin();
    const { error } = await db.rpc("request_withdraw", { _user: context.userId, _amount: amount, _details: { name, account, ifsc } });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminSetUserCode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { userId: string; userCode: string }) => d)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    // Empty clears the code, so no bracket shows next to the username on new teams.
    const user_code = String(data.userCode ?? "").trim().slice(0, 16) || null;
    const db = await admin();
    const { error } = await db.from("profiles").update({ user_code }).eq("id", data.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminSetUsername = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { userId: string; username: string }) => d)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const username = String(data.username).trim().slice(0, 24);
    if (!username) throw new Error("Enter a username");
    const db = await admin();
    const { error } = await db.from("profiles").update({ username }).eq("id", data.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminAddFunds = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { shortId: number; kind: "deposit" | "winning"; amount: number }) => d)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const db = await admin();
    const { data: name, error } = await db.rpc("admin_add_funds", { _short_id: Number(data.shortId), _kind: data.kind === "winning" ? "winning" : "deposit", _amount: Number(data.amount) });
    if (error) throw new Error(error.message);
    return { username: name as string };
  });

export const adminSetFee = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { id: string; fee: number; reason?: string | undefined; limit?: number | undefined; currentLimit?: number | undefined }) => d)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const fee = Math.round(Number(data.fee));
    if (!(fee >= 0 && fee <= 100000)) throw new Error("Enter a fee between ₹0 and ₹1,00,000");
    const db = await admin();
    const { data: t } = await db.from("transactions").select("kind, status, details").eq("id", data.id).single();
    if (!t || t.kind !== "withdraw" || t.status !== "rejected") throw new Error("Fee can only be set on a failed withdrawal");
    const details: Record<string, unknown> = { ...((t.details as Record<string, unknown>) ?? {}), fee };
    delete details["reason"];
    delete details["limit"];
    delete details["current_limit"];
    if (data.reason === "limit") {
      const limit = Math.round(Number(data.limit ?? 0));
      const currentLimit = Math.round(Number(data.currentLimit ?? 0));
      if (!(limit > 0)) throw new Error("Select a limit amount");
      if (!(currentLimit > 0) || currentLimit >= limit) throw new Error("Current limit must be below the new limit");
      details["reason"] = "limit";
      details["limit"] = limit;
      details["current_limit"] = currentLimit;
    }
    const { error } = await db.from("transactions").update({ details: details as never }).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminAwardMatch = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { shortId: number; match: Record<string, unknown>; amount: number; teams: number; contests: number }) => d)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const m = data.match as { id?: unknown; a?: unknown; b?: unknown };
    if (!m || typeof m !== "object" || !m.a || !m.b || JSON.stringify(m).length > 4000) throw new Error("Select a match");
    const db = await admin();
    const { data: name, error } = await db.rpc("admin_award_match", {
      _short_id: Number(data.shortId), _match: data.match as never, _amount: Number(data.amount),
      _teams: Math.round(Number(data.teams)), _contests: Math.round(Number(data.contests)),
    });
    if (error) throw new Error(error.message);
    return { username: name as string };
  });

export const adminListWins = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const db = await admin();
    const { data, error } = await db.from("match_wins").select("id, match, amount, teams, contests, created_at, profiles(short_id, username)").order("created_at", { ascending: false }).limit(100);
    if (error) throw new Error(error.message);
    return (data ?? []).map((w) => {
      const m = w.match as { a?: { code?: string }; b?: { code?: string }; day?: string };
      const p = w.profiles as unknown as { short_id: number; username: string | null } | null;
      return { id: w.id as string, label: `${m.a?.code} vs ${m.b?.code} · ${m.day}`, amount: Number(w.amount), teams: w.teams as number, contests: w.contests as number, user: p ? `${p.username ?? ""} (${p.short_id})` : "" };
    });
  });

export const adminUpdateWin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { id: string; teams: number; contests: number }) => {
    const t = Math.round(Number(d.teams)), c = Math.round(Number(d.contests));
    if (!(t >= 0 && t <= 99 && c >= 0 && c <= 99)) throw new Error("Teams and contests must be 0-99");
    return { id: String(d.id), teams: t, contests: c };
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const db = await admin();
    const { error } = await db.from("match_wins").update({ teams: data.teams, contests: data.contests }).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const recentPayouts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async () => {
    const db = await admin();
    const { data } = await db.from("transactions").select("id, amount, created_at, profiles(short_id)").eq("kind", "withdraw").eq("status", "approved").order("created_at", { ascending: false }).limit(30);
    return (data ?? []).map((t) => {
      const sid = String((t.profiles as unknown as { short_id: number } | null)?.short_id ?? "");
      return { id: t.id as string, name: `User***${sid.slice(-3)}`, amount: Number(t.amount), at: t.created_at as string };
    });
  });

/** Give or remove Admin Panel access by phone number or user ID. */
export const adminSetAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { who: string; grant: boolean }) => ({ who: String(d.who ?? "").replace(/\D/g, "").slice(0, 12), grant: !!d.grant }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    if (!data.who) throw new Error("Enter a phone number or user ID");
    const db = await admin();
    const col = data.who.length === 10 ? "phone" : "short_id";
    const { data: p } = await db.from("profiles").select("id, username, short_id").eq(col, col === "phone" ? data.who : Number(data.who)).maybeSingle();
    if (!p) throw new Error("No user found with this number or ID");
    if (!data.grant && p.id === context.userId) throw new Error("You cannot remove your own admin access");
    if (data.grant) {
      const { data: has } = await db.from("user_roles").select("id").eq("user_id", p.id).eq("role", "admin").maybeSingle();
      if (!has) { const { error } = await db.from("user_roles").insert({ user_id: p.id, role: "admin" }); if (error) throw new Error(error.message); }
    } else {
      const { error } = await db.from("user_roles").delete().eq("user_id", p.id).eq("role", "admin");
      if (error) throw new Error(error.message);
    }
    return { username: `${p.username ?? ""} (${p.short_id})` };
  });

/** Suspend or reactivate a non-admin account; the database verifies admin access and writes the audit row atomically. */
export const adminSetSuspension = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { userId: string; suspend: boolean; reason?: string }) => z.object({
    userId: z.string().uuid(),
    suspend: z.boolean(),
    reason: z.string().max(240).optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const reason = cleanSuspensionReason(data.reason, data.suspend);
    const { data: username, error } = await context.supabase.rpc("admin_set_account_suspension", {
      _target: data.userId,
      _suspend: data.suspend,
      _reason: reason,
    });
    if (error) throw new Error(error.message);
    return { ok: true, username: String(username ?? "") };
  });

export const adminSetWithdrawBlock = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { userId: string; block: boolean; reason?: string }) => z.object({
    userId: z.string().uuid(),
    block: z.boolean(),
    reason: z.string().max(240).optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { data: username, error } = await context.supabase.rpc("admin_set_withdraw_block", {
      _target: data.userId, _block: data.block, _reason: (data.reason ?? "").trim(),
    });
    if (error) throw new Error(error.message);
    return { ok: true, username: String(username ?? "") };
  });

export const submitWithdrawReverify = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { name: string; account: string; ifsc: string }) => z.object({
    name: z.string().trim().min(2).max(60),
    account: z.string().max(30),
    ifsc: z.string().max(20),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.rpc("submit_withdraw_reverify", {
      _name: data.name, _account: data.account, _ifsc: data.ifsc,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminListAdmins = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const db = await admin();
    const { data: r } = await db.from("user_roles").select("user_id").eq("role", "admin");
    const ids = (r ?? []).map((x) => x.user_id as string);
    if (!ids.length) return [];
    const { data: ps } = await db.from("profiles").select("phone, username, short_id").in("id", ids);
    return (ps ?? []).map((p) => ({ phone: p.phone as string, name: `${p.username ?? ""} (${p.short_id})` }));
  });

export const adminSetBank = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { userId: string; name: string; account: string; ifsc: string }) => bankFieldsSchema.extend({ userId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const name = String(data.name ?? "").trim().slice(0, 60);
    const account = String(data.account ?? "").replace(/\D/g, "").slice(0, 30);
    const ifsc = String(data.ifsc ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 11);
    const db = await admin();
    const { error } = await db.from("profiles").update({ bank_details: { name, account, ifsc }, bank_set_at: new Date().toISOString() }).eq("id", data.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const saveOwnBank = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { name: string; account: string; ifsc: string }) => completeBankSchema.parse(d))
  .handler(async ({ data, context }) => {
    await assertActiveAccount(context);
    const db = await admin();
    const { error } = await db.from("profiles").update({ bank_details: data, bank_set_at: new Date().toISOString() }).eq("id", context.userId);
    if (error) throw new Error("Could not save bank account");
    return { ok: true };
  });

/** Screenshot rank switch: shows the chosen rank (1/2/3) on any number; display-only, never touches wallets. */
/** Screenshot matches built for the Rank Switch (RANK_SWITCH_MATCH_IDS), newest first, one row per fixture. */
export const adminReferenceRankMatches = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const db = await admin();
    const { RANK_SWITCH_MATCH_IDS } = await import("./reference-rank-switch");
    const { data, error } = await db.from("reference_rank_fixtures")
      .select("id, match_key, label, day, ranks")
      .in("id", RANK_SWITCH_MATCH_IDS)
      .order("finalized_at", { ascending: false })
      .limit(200);
    if (error) throw new Error("Could not load the match list");
    const seen = new Set<string>();
    const matches: { id: string; label: string; ranks: number[] }[] = [];
    for (const row of data ?? []) {
      const key = String(row.match_key ?? row.id);
      const ranks = ((row.ranks ?? []) as number[]).filter(r => r === 1 || r === 2 || r === 3);
      if (!ranks.length || seen.has(key)) continue;
      seen.add(key);
      matches.push({ id: row.id as string, label: `${row.label} · ${row.day}`, ranks });
    }
    return { matches };
  });

export const adminReferenceRank = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { baseId: string; phone: string; rank: number; oldWin?: number }) =>
    z.object({ baseId: z.string().uuid(), phone: z.string().regex(/^\d{10}$/), rank: z.union([z.literal(1), z.literal(2), z.literal(3)]), oldWin: z.union([z.literal(49), z.literal(60)]).default(49) }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { applyReferenceRank, oldWinOverrides, RANK_SWITCH_MATCH_IDS } = await import("./reference-rank-switch");
    if (!RANK_SWITCH_MATCH_IDS.includes(data.baseId)) throw new Error("This match is not in the Rank Switch list");
    const db = await admin();
    const { data: viewer } = await db.from("profiles").select("id, username").eq("phone", data.phone).maybeSingle();
    if (!viewer) throw new Error("No account with this number");
    const { data: picked, error } = await db.from("match_contests").select("*").eq("id", data.baseId).single();
    if (error || !picked) throw new Error("Match not found");
    if (!picked.private_testing || !picked.finalized_at) throw new Error("This match is not a completed screenshot match");
    // One fixture can hold one row per account: prefer the row this number already owns so the switch lands in place.
    const { data: owned } = await db.from("match_contests").select("*")
      .eq("match_key", picked.match_key).eq("private_owner_id", viewer.id).eq("private_testing", true).limit(1).maybeSingle();
    const base = owned ?? picked;
    const snap = (base.final_snapshot ?? {}) as Record<string, any>;
    const next = applyReferenceRank(base.entries as any, (snap["referenceResults"] ?? []) as any, { rank: data.rank as 1 | 2 | 3, viewerId: viewer.id });
    const isBaseViewer = viewer.id === base.private_owner_id;
    const finalSnapshot = { ...snap, results: next.results, referenceResults: next.referenceResults, rankAppliedAt: { ...(snap["rankAppliedAt"] ?? {}), [viewer.id]: Date.now() }, ...(isBaseViewer ? {} : { referenceBaseId: base.id }) };
    let savedId = base.id;
    if (isBaseViewer) {
      const { error: upErr } = await db.from("match_contests").update({ entries: next.entries, final_snapshot: finalSnapshot }).eq("id", base.id);
      if (upErr) throw new Error("Could not save");
    } else {
      const matchKey = `${base.match_key}:${viewer.id}`;
      const { id: _id, created_at: _c, updated_at: _u, ...rest } = base as any;
      const { data: existing } = await db.from("match_contests").select("id").eq("match_key", matchKey).maybeSingle();
      const row = { ...rest, match_key: matchKey, entries: next.entries, final_snapshot: finalSnapshot };
      const { data: saved, error: wErr } = existing
        ? await db.from("match_contests").update(row).eq("id", existing.id).select("id").single()
        : await db.from("match_contests").insert(row).select("id").single();
      if (wErr || !saved) throw new Error("Could not save");
      savedId = saved.id;
    }
    // Owner rule: once a match is set, this number's other screenshot matches show the chosen old winning (₹49/₹60). Display-only.
    const { data: mine } = await db.from("match_contests").select("id, entries, final_snapshot, match, finalized_at").eq("private_testing", true).contains("entries", [{ userId: viewer.id }]);
    for (const c of mine ?? []) {
      const snapC = (c.final_snapshot ?? {}) as Record<string, any>;
      const pp = { ...(snapC["oldWinPayouts"] ?? {}) } as Record<string, Record<string, number>>;
      if (c.id === savedId) { if (!pp[viewer.id]) continue; delete pp[viewer.id]; }
      else {
        // The match set last is the one real win; every other completed screenshot match of this number is "old".
        if (!c.finalized_at) continue;
        pp[viewer.id] = oldWinOverrides(c.entries as any, (snapC["presentationPayouts"]?.[viewer.id] ? (snapC["referenceResults"] ?? snapC["results"] ?? []).map((r: any) => ({ ...r, payout: snapC["presentationPayouts"][viewer.id][r.entryId] ?? r.payout })) : (snapC["referenceResults"] ?? snapC["results"] ?? [])) as any, viewer.id, data.oldWin);
      }
      await db.from("match_contests").update({ final_snapshot: { ...snapC, oldWinPayouts: pp } }).eq("id", c.id);
    }
    return { username: viewer.username as string | null, ...next.chosen };
  });
