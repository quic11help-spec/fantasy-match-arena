import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { formatINR } from "@/lib/inr";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ChevronLeft, Search, Plus, Trash2, Save, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PredictionAdmin } from "@/components/come/PredictionAdmin";
import { ContestAdmin } from "@/components/come/ContestAdmin";
import { WinningAdmin } from "@/components/come/WinningAdmin";
import { LeaderboardNamesAdmin } from "@/components/come/LeaderboardNamesAdmin";
import { AdminFeePreview } from "@/components/come/AdminFeePreview";
import { ReferenceRankAdmin } from "@/components/come/ReferenceRankAdmin";
import { WithdrawalBlockAdmin } from "@/components/come/WithdrawalBlockAdmin";
import { WithdrawalNotificationAdmin } from "@/components/come/WithdrawalNotifications";
import { LIMIT_TIERS } from "@/lib/admin-fee-preview";
import { loadAdminRequests, REQUEST_PAGE_SIZE } from "@/lib/admin-requests";
import { ProfileNotice } from "@/components/come/ProfileNotice";
import { teamPoints } from "@/lib/team-scoring";
import { toast } from "sonner";
import { savedBank } from "@/lib/saved-bank";
import { bankForm as parseBankForm } from "@/lib/bank-form";
import { normalizeHeadOfficePhone } from "@/lib/account-safety";
import { supabase } from "@/integrations/supabase/client";
import { useProfile } from "@/hooks/use-profile";
import { getCompletedMatches, getLiveMatches, getMatchPoints } from "@/lib/cricket.functions";
import {
  completed as sampleCompleted,
  recommended as sampleUpcoming,
  adminFixtures,
} from "@/lib/come-data";
import type { Match } from "@/components/come/MatchCard";
import { megaKey, megaQuery } from "@/lib/mega";
import { liveBoardQuery, bannersQuery } from "@/lib/live-board";
import { applyBoard, boardFor, type LiveBoard, type BoardRow } from "@/lib/live-demo";
import {
  adminSaveLeaderboard,
  adminCreateUser,
  adminDecide,
  adminSetBalance,
  adminSetUsername,
  adminSetUserCode,
  adminSetBank,
  adminAddFunds,
  adminSetFee,
  adminAwardMatch,
  adminListWins,
  adminUpdateWin,
  adminSetAdmin,
  adminListAdmins,
  adminSetSuspension,
} from "@/lib/come.functions";

export const Route = createFileRoute("/_authenticated/admin")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Admin Panel – Come Sports" },
      { name: "description", content: "Manage users, balances and payment requests." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Admin Panel – Come Sports" },
      { property: "og:description", content: "Manage users and payment requests." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Admin,
});

const field =
  "h-11 w-full rounded-[10px] border border-night-line bg-night-tile px-3 text-[14px] text-night-text placeholder:text-night-sub outline-none focus:border-brand-teal";

type Tab =
  | "rank"
  | "users"
  | "suspended"
  | "withdrawblock"
  | "bank"
  | "notifications"
  | "money"
  | "winning"
  | "requests"
  | "utr"
  | "upi"
  | "mega"
  | "live"
  | "banner"
  | "admins"
  | "fee-sample"
  | "contests";
const TABS: [Tab, string][] = [
  ["users", "Users"],
  ["suspended", "Suspended"],
  ["withdrawblock", "Withdrawal Block"],
  ["bank", "Bank Account"],
  ["notifications", "Notifications"],
  ["money", "Add Money"],
  ["winning", "Winnings"],
  ["requests", "Deposit / Withdraw"],
  ["utr", "UTR Verify"],
  ["upi", "UPI"],
  ["mega", "Mega"],
  ["live", "Leaderboard"],
  ["contests", "Match Teams"],
  ["banner", "Banner"],
  ["admins", "Admins"],
  ["fee-sample", "Fee Sample"],
  ["rank", "Rank Switch"],
];

function Admin() {
  const { data: me, isLoading, isError, refetch } = useProfile();
  const [tab, setTab] = useState<Tab>("users");
  if (isLoading) return <p className="p-6 text-night-sub">Loading...</p>;
  if (isError)
    return (
      <ProfileNotice
        retry={() => {
          void refetch();
        }}
      />
    );
  if (!me?.isAdmin) return <p className="p-6 text-night-sub">This page is for admins only.</p>;
  return (
    <div className="min-h-screen bg-night pb-10 font-mont">
      <div className="relative flex h-14 items-center justify-center">
        <Link to="/home" className="absolute left-3 text-night-sub">
          <ChevronLeft className="h-7 w-7" />
        </Link>
        <h1 className="text-[20px] font-semibold text-night-text">Admin Panel</h1>
      </div>
      <div className="mx-4 grid grid-cols-3 gap-1 rounded-[10px] bg-night-tile p-1">
        {TABS.map(([t, name]) => (
          <Button
            key={t}
            variant="ghost"
            onClick={() => setTab(t)}
            className={`h-9 rounded-lg text-[12px] font-semibold ${tab === t ? "bg-brand-teal text-night-text" : "text-night-sub"}`}
          >
            {name}
          </Button>
        ))}
      </div>
      <div className="px-4 pt-4">
        {tab === "users" && <Users />}
        {tab === "suspended" && <SuspendedAccounts />}
        {tab === "withdrawblock" && <WithdrawalBlockAdmin />}
        {tab === "bank" && <Users bankOnly />}
        {tab === "notifications" && <WithdrawalNotificationAdmin />}
        {tab === "money" && <AddFunds />}
        {tab === "winning" && (
          <div className="space-y-3">
            <WinningAdmin />
            <details>
              <summary className="cursor-pointer text-[13px] text-night-sub">
                Manual match adjustment
              </summary>
              <AwardMatch />
            </details>
            <GivenWins />
          </div>
        )}
        {tab === "requests" && <Requests />}
        {tab === "utr" && <Requests utrOnly />}
        {tab === "upi" && <UpiSettings />}
        {tab === "mega" && <MegaSettings />}
        {tab === "live" && (
          <div className="space-y-5">
            <LeaderboardNamesAdmin />
            <details>
              <summary className="cursor-pointer text-[13px] text-night-sub">
                API team setup
              </summary>
              <LiveBoardSettings />
            </details>
          </div>
        )}
        {tab === "contests" && <ContestAdmin />}
        {tab === "banner" && <BannerSettings />}
        {tab === "admins" && <AdminAccess />}
        {tab === "fee-sample" && <AdminFeePreview />}
        {tab === "rank" && <ReferenceRankAdmin />}
      </div>
    </div>
  );
}

function UpiSettings() {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["upi-ids"],
    queryFn: async () =>
      (await supabase.from("app_settings").select("upi_ids, pay_phone").eq("id", 1).single()).data,
  });
  const [text, setText] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const value = text ?? (data?.upi_ids ?? []).join("\n");
  const [ph, setPh] = useState<string | null>(null);
  const phone = ph ?? data?.pay_phone ?? "";
  const save = async () => {
    const ids = value
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (phone && !/^\d{10}$/.test(phone)) return toast.error("Phone number must be 10 digits.");
    if (!ids.length || ids.some((s) => !/^[\w.-]+@[\w.-]+$/.test(s)))
      return toast.error("Enter valid UPI IDs, one per line.");
    setBusy(true);
    const { error } = await supabase
      .from("app_settings")
      .update({ upi_ids: ids, pay_phone: phone || null, updated_at: new Date().toISOString() })
      .eq("id", 1);
    setBusy(false);
    if (error) return toast.error("Could not save UPI IDs.");
    toast.success("UPI IDs updated.");
    setText(null);
    setPh(null);
    qc.invalidateQueries({ queryKey: ["upi-ids"] });
    return undefined;
  };
  return (
    <div className="space-y-3">
      <p className="text-[14px] text-night-sub">
        Payment UPI IDs (one per line). Each payment randomly shows one of these.
      </p>
      <textarea
        value={value}
        onChange={(e) => setText(e.target.value)}
        rows={5}
        className={`${field} h-auto py-2`}
      />
      <p className="text-[14px] text-night-sub">
        Optional: mobile number for Google Pay / PhonePe / Paytm (leave empty to hide).
      </p>
      <input
        inputMode="numeric"
        value={phone}
        onChange={(e) => setPh(e.target.value.replace(/\D/g, "").slice(0, 10))}
        placeholder="10-digit mobile number"
        className={field}
      />
      <button
        disabled={busy}
        onClick={save}
        className="h-11 w-full rounded-[10px] bg-brand-yellow font-semibold text-night disabled:opacity-60"
      >
        {busy ? "Saving..." : "Save"}
      </button>
      <UsdtSettings />
      <PredictionAdmin />
    </div>
  );
}

function UsdtSettings() {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["usdt-addresses"],
    queryFn: async () =>
      ((await supabase.from("app_settings").select("usdt_addresses").eq("id", 1).single()).data?.usdt_addresses ?? {}) as Record<string, string>,
  });
  const [edit, setEdit] = useState<Record<string, string>>({});
  const nets = ["ERC20", "BEP20", "TRC20"];
  const save = async () => {
    const next: Record<string, string> = {};
    for (const n of nets) {
      const v = (edit[n] ?? data?.[n] ?? "").trim();
      if (v) next[n] = v;
    }
    const { error } = await supabase.from("app_settings").update({ usdt_addresses: next, updated_at: new Date().toISOString() }).eq("id", 1);
    if (error) return toast.error("Could not save USDT addresses.");
    toast.success("USDT addresses updated.");
    setEdit({});
    qc.invalidateQueries({ queryKey: ["usdt-addresses"] });
    return undefined;
  };
  return (
    <div className="mt-6 space-y-2">
      <p className="text-[14px] text-night-sub">USDT deposit addresses (leave empty to hide).</p>
      {nets.map((n) => (
        <input key={n} value={edit[n] ?? data?.[n] ?? ""} onChange={(e) => setEdit({ ...edit, [n]: e.target.value })} placeholder={`${n} address`} className={field} />
      ))}
      <button onClick={save} className="h-11 w-full rounded-[10px] bg-brand-yellow font-semibold text-night">Save USDT addresses</button>
    </div>
  );
}

function Users({ bankOnly = false }: { bankOnly?: boolean }) {
  const qc = useQueryClient();
  const create = useServerFn(adminCreateUser);
  const [phone, setPhone] = useState("");
  const [balance, setBalance] = useState("0");
  const [username, setUsername] = useState("");
  const [userCode, setUserCode] = useState("");
  const [q, setQ] = useState("");
  const { data: all = [] } = useQuery({
    queryKey: ["admin-users"],
    staleTime: 30_000,
    queryFn: async () =>
      (await supabase.from("profiles").select("*").order("created_at", { ascending: false }))
        .data ?? [],
  });
  const ql = q.trim().toLowerCase();
  const users = ql
    ? all.filter((u) => `${u.username ?? ""} ${u.phone} ${u.short_id}`.toLowerCase().includes(ql))
    : all;
  return (
    <div>
      <input
        className={field}
        placeholder={bankOnly ? "Phone number daalo" : "Search name, phone or ID"}
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      {!bankOnly && <form
        className="mt-3 space-y-2.5 rounded-xl border border-night-line p-3"
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            if (!username.trim()) {
              toast.error("Enter a username");
              return;
            }
            await create({ data: { phone, balance: Number(balance), username, userCode } });
            toast.success(`User ${phone} created`);
            setPhone("");
            setBalance("0");
            setUsername("");
            setUserCode("");
            qc.invalidateQueries({ queryKey: ["admin-users"] });
            qc.invalidateQueries({ queryKey: ["admin-wins"] });
          } catch (err) {
            toast.error((err as Error).message);
          }
        }}
      >
        <p className="text-[14px] font-semibold text-night-text">Create new user</p>
        <input
          className={field}
          inputMode="numeric"
          placeholder="Mobile number"
          value={phone}
          onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
        />
        <input
          className={field}
          placeholder="Username (e.g. Rahul123)"
          value={username}
          onChange={(e) => setUsername(e.target.value.slice(0, 24))}
        />
        <input
          className={field}
          placeholder="Code in bracket (optional, e.g. KYC1S)"
          value={userCode}
          onChange={(e) => setUserCode(e.target.value.slice(0, 16))}
        />
        <input
          className={field}
          inputMode="decimal"
          placeholder="Starting deposit balance ₹"
          value={balance}
          onChange={(e) => setBalance(e.target.value)}
        />
        <button className="btn-yellow h-11 w-full rounded-[10px] font-bold text-night-text">
          Create User
        </button>
      </form>}
      <p className="mb-2 mt-5 text-[14px] text-night-sub">All users ({all.length})</p>
      <div className="space-y-2.5">
        {users.map((u) => (
          <UserRow key={u.id} u={u} bankOnly={bankOnly} />
        ))}
      </div>
    </div>
  );
}

function UserRow({
  u,
  bankOnly = false,
}: {
  bankOnly?: boolean;
  u: {
    id: string;
    phone: string;
    balance: number;
    withdrawable: number;
    username: string | null;
    short_id: number;
    user_code: string | null;
    bank_details?: unknown;
    suspended_at: string | null;
    suspension_reason: string | null;
  };
}) {
  const setBankFn = useServerFn(adminSetBank);
  const [bankForm, setBankForm] = useState(() => parseBankForm(u.bank_details));
  const qc = useQueryClient();
  const setBal = useServerFn(adminSetBalance);
  const setName = useServerFn(adminSetUsername);
  const [name, setNamev] = useState(u.username ?? "");
  const setCode = useServerFn(adminSetUserCode);
  const [ucode, setUcode] = useState(u.user_code ?? "");
  const [open, setOpen] = useState(false);
  const bankBlock = (
          <div className="space-y-2 rounded-[10px] bg-night-deep p-2.5">
            <p className="text-[13px] font-semibold text-night-text">Bank account</p>
            <input className={field} placeholder="Account Holder Name" value={bankForm.name} onChange={(e) => setBankForm({ ...bankForm, name: e.target.value.slice(0, 60) })} />
            <input className={field} inputMode="numeric" placeholder="Account Number" value={bankForm.account} onChange={(e) => setBankForm({ ...bankForm, account: e.target.value.replace(/\D/g, "").slice(0, 30) })} />
            <input className={`${field} uppercase`} placeholder="IFSC Code" value={bankForm.ifsc} onChange={(e) => setBankForm({ ...bankForm, ifsc: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 11) })} />
            <button
              className="h-10 w-full rounded-[10px] bg-brand-teal text-[13px] font-semibold text-night-text"
              onClick={async () => {
                try {
                  await setBankFn({ data: { userId: u.id, ...bankForm } });
                  toast.success("Bank account changed");
                  qc.invalidateQueries({ queryKey: ["admin-users"] });
                  qc.invalidateQueries({ queryKey: ["admin-bank", u.id] });
                } catch (err) {
                  toast.error((err as Error).message);
                }
              }}
            >
              Change Bank Account
            </button>
          </div>
  );
  const [bal, setBalv] = useState(String(u.balance));
  const [wd, setWd] = useState(String(u.withdrawable));
  return (
    <div className="rounded-xl bg-night-tile p-3">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between text-left"
      >
        <span className="min-w-0">
          <span className="block font-semibold text-night-text">
            {u.username || "No name"}
            {u.suspended_at && <span className="ml-2 rounded bg-brand-red/15 px-2 py-0.5 text-[10px] font-bold text-brand-red">Suspended</span>}
          </span>
          <span className="block text-[12px] text-night-sub">Phone: +91 {u.phone}</span>
          <span className="block text-[12px] text-night-sub">
            User ID: {u.short_id}
            {u.user_code ? ` · Code: ${u.user_code}` : ""}
          </span>
        </span>
        <span className="shrink-0 text-right text-[12px] text-night-sub">
          Total
          <span className="block text-[14px] font-semibold text-night-text">
            {formatINR(u.balance)}
          </span>
          Winning
          <span className="block text-[14px] font-semibold text-brand-green">
            {formatINR(u.withdrawable)}
          </span>
        </span>
      </button>
      {open && bankOnly && (
        <div className="mt-3 space-y-2.5">
          {bankBlock}
        </div>
      )}
      {open && !bankOnly && (
        <div className="mt-3 space-y-2.5">
          <div className="flex gap-2">
            <input
              className={field}
              placeholder="Username"
              value={name}
              onChange={(e) => setNamev(e.target.value.slice(0, 24))}
            />
            <button
              className="shrink-0 rounded-[10px] bg-brand-teal px-3 text-[13px] font-semibold text-night-text"
              onClick={async () => {
                try {
                  await setName({ data: { userId: u.id, username: name } });
                  toast.success("Username updated");
                  qc.invalidateQueries({ queryKey: ["admin-users"] });
                } catch (err) {
                  toast.error((err as Error).message);
                }
              }}
            >
              Set
            </button>
          </div>
          <div className="flex gap-2">
            <input
              className={field}
              placeholder="Code in bracket (empty = no bracket)"
              value={ucode}
              onChange={(e) => setUcode(e.target.value.slice(0, 16))}
            />
            <button
              className="shrink-0 rounded-[10px] bg-brand-teal px-3 text-[13px] font-semibold text-night-text"
              onClick={async () => {
                try {
                  await setCode({ data: { userId: u.id, userCode: ucode } });
                  toast.success(ucode.trim() ? "Code updated" : "Code removed");
                  qc.invalidateQueries({ queryKey: ["admin-users"] });
                } catch (err) {
                  toast.error((err as Error).message);
                }
              }}
            >
              Set
            </button>
          </div>
          {bankBlock}
          <div className="flex gap-2">
            <input
              className={field}
              inputMode="decimal"
              placeholder="Total balance ₹"
              value={bal}
              onChange={(e) => setBalv(e.target.value.replace(/[^\d.]/g, ""))}
            />
            <input
              className={field}
              inputMode="decimal"
              placeholder="Winning ₹"
              value={wd}
              onChange={(e) => setWd(e.target.value.replace(/[^\d.]/g, ""))}
            />
            <button
              className="shrink-0 rounded-[10px] bg-brand-teal px-3 text-[13px] font-semibold text-night-text"
              onClick={async () => {
                const num = (s: string) => Number(String(s).replace(/[^\d.]/g, "") || 0);
                try {
                  await setBal({
                    data: { userId: u.id, balance: num(bal), withdrawable: num(wd) },
                  });
                  toast.success("Balance updated");
                  qc.invalidateQueries({ queryKey: ["admin-users"] });
                } catch (err) {
                  toast.error((err as Error).message);
                }
              }}
            >
              Save
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function SuspendedAccounts() {
  const qc = useQueryClient();
  const setSuspension = useServerFn(adminSetSuspension);
  const [reason, setReason] = useState("");
  const [q, setQ] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const { data: all = [] } = useQuery({
    queryKey: ["admin-users"],
    staleTime: 30_000,
    queryFn: async () =>
      (await supabase.from("profiles").select("*").order("created_at", { ascending: false }))
        .data ?? [],
  });
  const { data: history = [] } = useQuery({
    queryKey: ["admin-suspension-history"],
    staleTime: 30_000,
    queryFn: async () =>
      (
        await supabase
          .from("account_suspensions")
          .select("id, user_id, action, reason, created_at")
          .in("action", ["suspended", "reactivated"])
          .order("created_at", { ascending: false })
          .limit(20)
      ).data ?? [],
  });
  const suspended = all.filter((u) => u.suspended_at);
  const ql = q.trim().toLowerCase();
  const matches = ql
    ? all
        .filter((u) => !u.suspended_at && `${u.username ?? ""} ${u.phone} ${u.short_id}`.toLowerCase().includes(ql))
        .slice(0, 8)
    : [];
  const names = new Map(all.map((u) => [u.id, `${u.username || "No name"} · +91 ${u.phone}`]));
  const run = async (u: { id: string; username: string | null }, suspend: boolean) => {
    if (busyId) return;
    setBusyId(u.id);
    try {
      const r = await setSuspension({ data: { userId: u.id, suspend, reason } });
      toast.success(suspend ? `${r.username || "User"} suspended` : `${r.username || "User"} reactivated`);
      setReason("");
      qc.invalidateQueries({ queryKey: ["admin-users"] });
      qc.invalidateQueries({ queryKey: ["admin-suspension-history"] });
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusyId(null);
    }
  };
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-brand-red/40 bg-night-deep p-3">
        <div className="flex items-center gap-2">
          <ShieldAlert className="size-5 shrink-0 text-brand-red" aria-hidden="true" />
          <p className="text-[14px] font-semibold text-night-text">Suspended accounts ({suspended.length})</p>
        </div>
        <p className="mt-1 text-[12px] leading-5 text-night-sub">
          These accounts cannot log in or start paid actions. Their wallet, teams and history stay
          untouched. Reactivate any time.
        </p>
        {!suspended.length && (
          <p className="mt-3 text-[13px] text-night-sub">No account is suspended right now.</p>
        )}
        <div className="mt-3 space-y-2.5">
          {suspended.map((u) => (
            <div key={u.id} className="rounded-[10px] border border-night-line bg-night-tile p-3">
              <p className="text-[14px] font-semibold text-night-text">{u.username || "No name"}</p>
              <p className="text-[12px] text-night-sub">Phone: +91 {u.phone} · User ID: {u.short_id}</p>
              <p className="mt-1 text-[12px] text-night-sub">
                Suspended: {u.suspended_at ? new Date(u.suspended_at).toLocaleString() : "—"}
              </p>
              <p className="mt-1 text-[12px] text-night-text">
                Reason: {u.suspension_reason || "Not recorded"}
              </p>
              <button
                type="button"
                disabled={busyId === u.id}
                onClick={() => run(u, false)}
                className="mt-2 h-10 w-full rounded-[10px] bg-brand-teal text-[13px] font-semibold text-night-text disabled:opacity-50"
              >
                {busyId === u.id ? "Saving..." : "Reactivate account"}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2.5 rounded-xl border border-night-line p-3">
        <p className="text-[14px] font-semibold text-night-text">Suspend an account</p>
        <p className="text-[12px] leading-5 text-night-sub">
          Search by name, phone or User ID, write the reason, then suspend. Admin accounts cannot be
          suspended.
        </p>
        <input
          className={field}
          placeholder="Search name, phone or User ID"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <input
          className={field}
          placeholder="Suspension reason (required)"
          value={reason}
          onChange={(e) => setReason(e.target.value.slice(0, 240))}
        />
        {!ql && <p className="text-[12px] text-night-sub">Type above to find an account.</p>}
        {ql && !matches.length && <p className="text-[12px] text-night-sub">No active account matched.</p>}
        <div className="space-y-2">
          {matches.map((u) => (
            <div key={u.id} className="flex items-center justify-between gap-2 rounded-[10px] bg-night-tile p-2.5">
              <span className="min-w-0">
                <span className="block text-[13px] font-semibold text-night-text">{u.username || "No name"}</span>
                <span className="block text-[12px] text-night-sub">
                  +91 {u.phone} · ID {u.short_id} · {formatINR(u.balance)}
                </span>
              </span>
              <button
                type="button"
                disabled={busyId === u.id}
                onClick={() => run(u, true)}
                className="h-9 shrink-0 rounded-[10px] bg-brand-red px-3 text-[12px] font-semibold text-night-text disabled:opacity-50"
              >
                {busyId === u.id ? "Saving..." : "Suspend"}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2 rounded-xl border border-night-line p-3">
        <p className="text-[14px] font-semibold text-night-text">Suspension history</p>
        <p className="text-[12px] text-night-sub">Only admins can read this log.</p>
        {!history.length && <p className="text-[13px] text-night-sub">Nothing recorded yet.</p>}
        <div className="space-y-2">
          {history.map((h) => (
            <div key={h.id} className="rounded-[10px] bg-night-tile p-2.5">
              <p className="text-[13px] font-semibold text-night-text">
                {names.get(h.user_id) ?? "Removed account"}
                <span
                  className={`ml-2 rounded px-2 py-0.5 text-[10px] font-bold ${
                    h.action === "suspended" ? "bg-brand-red/15 text-brand-red" : "bg-brand-green/15 text-brand-green"
                  }`}
                >
                  {h.action === "suspended" ? "SUSPENDED" : "REACTIVATED"}
                </span>
              </p>
              <p className="mt-1 text-[12px] text-night-sub">{h.reason}</p>
              <p className="mt-1 text-[11px] text-night-sub">{new Date(h.created_at).toLocaleString()}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AddFunds() {
  const qc = useQueryClient();
  const add = useServerFn(adminAddFunds);
  const [id, setId] = useState("");
  const [amt, setAmt] = useState("");
  const [kind, setKind] = useState<"deposit" | "winning">("winning");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="space-y-2.5 rounded-xl border border-brand-yellow/50 p-3"
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        setBusy(true);
        try {
          const r = await add({ data: { shortId: Number(id), kind, amount: Number(amt) } });
          toast.success(
            `${formatINR(Number(amt))} added to ${r.username ?? id} (${kind === "winning" ? "Winning" : "Deposit"})`,
          );
          setAmt("");
          qc.invalidateQueries({ queryKey: ["admin-users"] });
        } catch (err) {
          toast.error((err as Error).message);
        } finally {
          setBusy(false);
        }
      }}
    >
      <p className="text-[14px] font-semibold text-night-text">Add money by User ID</p>
      <input
        className={field}
        inputMode="numeric"
        placeholder="User ID (e.g. 36176514)"
        value={id}
        onChange={(e) => setId(e.target.value.replace(/\D/g, ""))}
      />
      <div className="grid grid-cols-2 gap-2">
        {(["winning", "deposit"] as const).map((k) => (
          <button
            type="button"
            key={k}
            onClick={() => setKind(k)}
            className={`h-10 rounded-[10px] text-[14px] font-semibold ${kind === k ? "bg-brand-teal text-night-text" : "bg-night-tile text-night-sub"}`}
          >
            {k === "winning" ? "Winning (withdrawable)" : "Deposit"}
          </button>
        ))}
      </div>
      <input
        className={field}
        inputMode="decimal"
        placeholder="Amount ₹ (up to 10 Crore)"
        value={amt}
        onChange={(e) => setAmt(e.target.value.replace(/[^\d.]/g, ""))}
      />
      {amt && <p className="text-[12px] text-night-sub">{formatINR(Number(amt))}</p>}
      <button
        disabled={busy}
        className="btn-yellow h-11 w-full rounded-[10px] font-bold text-night-text disabled:opacity-60"
      >
        {busy ? "Adding..." : "Add Money"}
      </button>
    </form>
  );
}

function GivenWins() {
  const list = useServerFn(adminListWins);
  const save = useServerFn(adminUpdateWin);
  const {
    data = [],
    refetch,
    isPending,
    isError,
  } = useQuery({ queryKey: ["admin-wins"], queryFn: () => list(), staleTime: 30_000 });
  return (
    <div className="space-y-2 rounded-xl border border-night-line p-3">
      <p className="text-[14px] font-semibold text-night-text">
        Given winnings · edit Teams / Contests
      </p>
      {isPending && <p className="text-[12px] text-night-sub">Loading…</p>}
      {isError && (
        <p className="text-[12px] text-destructive">Could not load. Pull down to refresh.</p>
      )}
      {!isPending && !isError && !data.length && (
        <p className="text-[12px] text-night-sub">None yet</p>
      )}
      {data.map((w) => (
        <WinRow
          key={`${w.id}-${w.teams}-${w.contests}`}
          w={w}
          onSave={async (teams, contests) => {
            try {
              await save({ data: { id: w.id, teams, contests } });
              toast.success("Updated");
              refetch();
            } catch (e) {
              toast.error((e as Error).message);
            }
          }}
        />
      ))}
    </div>
  );
}

function WinRow({
  w,
  onSave,
}: {
  w: { label: string; user: string; amount: number; teams: number; contests: number };
  onSave: (t: number, c: number) => Promise<void>;
}) {
  const [t, setT] = useState(String(w.teams));
  const [c, setC] = useState(String(w.contests));
  const [busy, setBusy] = useState(false);
  return (
    <div className="rounded-lg bg-night-tile p-2 text-[12px] text-night-sub">
      <p className="text-night-text">
        {w.label} · {formatINR(w.amount)}
      </p>
      <p>{w.user}</p>
      <div className="mt-1.5 flex gap-2">
        <span className="flex-1">Teams</span>
        <span className="flex-1">Contests</span>
        <span className="w-[60px]" />
      </div>
      <div className="mt-1 flex gap-2">
        <input
          className={field}
          inputMode="numeric"
          placeholder="Teams"
          value={t}
          onChange={(e) => setT(e.target.value.replace(/\D/g, "").slice(0, 2))}
        />
        <input
          className={field}
          inputMode="numeric"
          placeholder="Contests"
          value={c}
          onChange={(e) => setC(e.target.value.replace(/\D/g, "").slice(0, 2))}
        />
        <button
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await onSave(Number(t), Number(c));
            setBusy(false);
          }}
          className="shrink-0 rounded-[10px] bg-brand-green px-3 font-bold text-night-text disabled:opacity-60"
        >
          Save
        </button>
      </div>
    </div>
  );
}

function HeadOfficeContactSettings() {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["head-office-contact-admin"],
    queryFn: async () => (await supabase.from("app_settings").select("head_office_phone").eq("id", 1).maybeSingle()).data,
  });
  const [draft, setDraft] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const value = draft ?? data?.head_office_phone ?? "";
  const save = async () => {
    const normalized = normalizeHeadOfficePhone(value);
    if (value.trim() && !normalized) return toast.error("Enter a valid 10–15 digit contact number");
    setBusy(true);
    const { error } = await supabase.from("app_settings").update({ head_office_phone: normalized || null, updated_at: new Date().toISOString() }).eq("id", 1);
    setBusy(false);
    if (error) return toast.error("Could not save Head Office contact");
    setDraft(null);
    qc.invalidateQueries({ queryKey: ["head-office-contact-admin"] });
    qc.invalidateQueries({ queryKey: ["head-office-contact"] });
    toast.success("Head Office contact updated");
    return undefined;
  };
  return (
    <div className="space-y-2.5 rounded-xl border border-night-line p-3">
      <p className="text-[14px] font-semibold text-night-text">Head Office contact</p>
      <p className="text-[12px] text-night-sub">This number appears on the suspended account screen after OTP login.</p>
      <input className={field} inputMode="tel" placeholder="e.g. +91 98765 43210" value={value} onChange={(e) => setDraft(e.target.value.slice(0, 20))} />
      <button type="button" disabled={busy} className="h-10 w-full rounded-[10px] bg-brand-teal text-[13px] font-semibold text-night-text disabled:opacity-50" onClick={save}>
        {busy ? "Saving..." : "Save Head Office number"}
      </button>
    </div>
  );
}

function AdminAccess() {
  const qc = useQueryClient();
  const set = useServerFn(adminSetAdmin);
  const list = useServerFn(adminListAdmins);
  const { data: admins = [] } = useQuery({
    queryKey: ["admin-admins"],
    queryFn: () => list(),
    staleTime: 30_000,
  });
  const [who, setWho] = useState("");
  const [busy, setBusy] = useState(false);
  const run = async (grant: boolean) => {
    if (busy) return;
    setBusy(true);
    try {
      const r = await set({ data: { who, grant } });
      toast.success(
        grant ? `Admin access given to ${r.username}` : `Admin access removed from ${r.username}`,
      );
      setWho("");
      qc.invalidateQueries({ queryKey: ["admin-admins"] });
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="space-y-4">
      <HeadOfficeContactSettings />
      <div className="space-y-2.5 rounded-xl border border-brand-yellow/50 p-3">
      <p className="text-[14px] font-semibold text-night-text">Admin access</p>
      <p className="text-[12px] text-night-sub">
        Enter a 10-digit phone number or user ID. They get the full Admin Panel after reopening the
        app.
      </p>
      <input
        className={field}
        inputMode="numeric"
        placeholder="Phone number or user ID"
        value={who}
        onChange={(e) => setWho(e.target.value.replace(/\D/g, "").slice(0, 12))}
      />
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => run(true)}
          className="h-11 rounded-[10px] bg-brand-yellow font-semibold text-night disabled:opacity-60"
        >
          Give admin
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => run(false)}
          className="h-11 rounded-[10px] border border-night-line font-semibold text-night-text disabled:opacity-60"
        >
          Remove admin
        </button>
      </div>
      {admins.length > 0 && (
        <div className="text-[12px] text-night-sub">
          Admins: {admins.map((a) => `${a.name} · ${a.phone}`).join(", ")}
        </div>
      )}
      </div>
    </div>
  );
}

function AwardMatch() {
  const qc = useQueryClient();
  const award = useServerFn(adminAwardMatch);
  const { data: done = [] } = useQuery({
    queryKey: ["admin-completed"],
    staleTime: 300_000,
    queryFn: () => getCompletedMatches().catch(() => [] as Match[]),
  });
  const key = (m: Match) => [m.a.code, m.b.code].sort().join("-") + m.day;
  const { data: up = [] } = useQuery({
    queryKey: ["admin-upcoming"],
    staleTime: 300_000,
    queryFn: () => getLiveMatches().catch(() => [] as Match[]),
  });
  const options: Match[] = [];
  for (const m of [...done, ...sampleCompleted, ...up, ...sampleUpcoming, ...adminFixtures])
    if (!options.some((o) => key(o) === key(m))) options.push(m);
  const ts = (m: Match) => {
    if (m.start) {
      const t = new Date(m.start).getTime();
      if (!isNaN(t)) return t;
    }
    const d = new Date();
    const rel = /^today$/i.test(m.day)
      ? 0
      : /^tomorrow$/i.test(m.day)
        ? 1
        : /^yesterday$/i.test(m.day)
          ? -1
          : null;
    const dayStr =
      rel === null
        ? `${m.day} ${d.getFullYear()}`
        : new Date(d.getTime() + rel * 864e5).toDateString();
    const t = Date.parse(`${dayStr} ${m.time || ""}`.trim());
    return isNaN(t) ? Date.parse(dayStr) || 0 : t;
  };
  const label = (m: Match) =>
    new Date(ts(m)).toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Kolkata",
    });
  const now = Date.now() - 5 * 3600_000;
  const upcoming = options.filter((m) => ts(m) >= now).sort((x, y) => ts(x) - ts(y));
  const past = options.filter((m) => ts(m) < now).sort((x, y) => ts(y) - ts(x));
  const [id, setId] = useState("");
  const [mid, setMid] = useState("");
  const [matchSearch, setMatchSearch] = useState("");
  const [amt, setAmt] = useState("");
  const [teams, setTeams] = useState("1");
  const [contests, setContests] = useState("1");
  const [busy, setBusy] = useState(false);
  const pick = options.find((o) => o.id === mid);
  return (
    <form
      className="space-y-2.5 rounded-xl border border-brand-green/50 p-3"
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        if (!pick) {
          toast.error("Select a match");
          return;
        }
        setBusy(true);
        try {
          const { footer: _f, won: _w, ...m } = pick;
          if (m.start)
            m.day = new Date(m.start).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              timeZone: "Asia/Kolkata",
            });
          const r = await award({
            data: {
              shortId: Number(id),
              match: m,
              amount: Number(amt),
              teams: Number(teams),
              contests: Number(contests),
            },
          });
          toast.success(
            `${formatINR(Number(amt))} winning for ${pick.a.code} vs ${pick.b.code} given to ${r.username ?? id}`,
          );
          setAmt("");
          qc.invalidateQueries({ queryKey: ["admin-users"] });
          qc.invalidateQueries({ queryKey: ["admin-wins"] });
        } catch (err) {
          toast.error((err as Error).message);
        } finally {
          setBusy(false);
        }
      }}
    >
      <p className="text-[14px] font-semibold text-night-text">Give match winning</p>
      <p className="text-[12px] text-night-sub">
        Shows on the user's Home and My Matches as "Won ₹..." and adds it to their winning balance.
      </p>
      <input
        className={field}
        inputMode="numeric"
        placeholder="User ID (e.g. 36176514)"
        value={id}
        onChange={(e) => setId(e.target.value.replace(/\D/g, ""))}
      />
      <MatchSearch value={matchSearch} onChange={setMatchSearch} />
      <select className={field} value={mid} onChange={(e) => setMid(e.target.value)}>
        <option value="">Select match (by date)</option>
        <optgroup label="Upcoming / Live (nearest first)">
          {upcoming
            .filter((m) => matchesSearch(m, matchSearch))
            .map((o) => (
              <option key={o.id} value={o.id}>
                {label(o)} · {o.a.code} vs {o.b.code}
              </option>
            ))}
        </optgroup>
        <optgroup label="Completed (latest first)">
          {past
            .filter((m) => matchesSearch(m, matchSearch))
            .map((o) => (
              <option key={o.id} value={o.id}>
                {label(o)} · {o.a.code} vs {o.b.code}
              </option>
            ))}
        </optgroup>
      </select>
      <input
        className={field}
        inputMode="decimal"
        placeholder="Winning amount ₹ (0 = no win)"
        value={amt}
        onChange={(e) => setAmt(e.target.value.replace(/[^\d.]/g, ""))}
      />
      <div className="grid grid-cols-2 gap-2 text-[12px] text-night-sub">
        <span>Teams</span>
        <span>Contests</span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <input
          className={field}
          inputMode="numeric"
          placeholder="Teams"
          value={teams}
          onChange={(e) => setTeams(e.target.value.replace(/\D/g, "").slice(0, 2))}
        />
        <input
          className={field}
          inputMode="numeric"
          placeholder="Contests"
          value={contests}
          onChange={(e) => setContests(e.target.value.replace(/\D/g, "").slice(0, 2))}
        />
      </div>
      {pick && amt && (
        <p className="text-[12px] text-night-sub">
          User will see: {pick.a.code} vs {pick.b.code} · {teams} Teams · {contests} Contests · Won{" "}
          {formatINR(Number(amt))}
        </p>
      )}
      <button
        disabled={busy}
        className="h-11 w-full rounded-[10px] bg-brand-green font-bold text-night-text disabled:opacity-60"
      >
        {busy ? "Saving..." : "Give Winning"}
      </button>
    </form>
  );
}

function ReasonFields({
  reason,
  setReason,
  limit,
  setLimit,
  currentLimit,
  setCurrentLimit,
}: {
  reason: "bank" | "limit";
  setReason: (r: "bank" | "limit") => void;
  limit: string;
  setLimit: (l: string) => void;
  currentLimit: string;
  setCurrentLimit: (l: string) => void;
}) {
  return (
    <div className="mt-1.5 space-y-1.5">
      <div className="flex gap-2">
        {(["bank", "limit"] as const).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setReason(r)}
            className={`h-8 flex-1 rounded-lg text-[12px] font-semibold ${reason === r ? "bg-brand-yellow text-night-deep" : "bg-night-tile text-night-sub"}`}
          >
            {r === "bank" ? "Bank issue" : "Limit increase"}
          </button>
        ))}
      </div>
      {reason === "limit" && (
        <>
          <select
            value={currentLimit}
            onChange={(e) => setCurrentLimit(e.target.value)}
            className="h-9 w-full rounded-lg bg-night-tile px-2 text-[14px] text-night-text outline-none"
          >
            <option value="">Current credit line (user's limit now)</option>
            {LIMIT_TIERS.map((t) => (
              <option key={t.limit} value={t.limit}>
                {t.label}
              </option>
            ))}
          </select>
          <select
            value={limit}
            onChange={(e) => setLimit(e.target.value)}
            className="h-9 w-full rounded-lg bg-night-tile px-2 text-[14px] text-night-text outline-none"
          >
            <option value="">New limit after increase</option>
            {LIMIT_TIERS.filter((t) => !currentLimit || t.limit > Number(currentLimit)).map((t) => (
              <option key={t.limit} value={t.limit}>
                {t.label}
              </option>
            ))}
          </select>
          {limit && (
            <p className="text-[11px] text-night-dim">
              Suggested fee ₹{(LIMIT_TIERS.find((t) => t.limit === Number(limit))?.fee ?? 0).toLocaleString("en-IN")} (auto-filled, change if you want)
            </p>
          )}
        </>
      )}
    </div>
  );
}

function FeeBox({ id, fee, reason, limit, currentLimit }: { id: string; fee?: number | undefined; reason?: string | undefined; limit?: number | undefined; currentLimit?: number | undefined }) {
  const qc = useQueryClient();
  const set = useServerFn(adminSetFee);
  const [v, setV] = useState(fee ? String(fee) : "");
  const [r, setR] = useState<"bank" | "limit">(reason === "limit" ? "limit" : "bank");
  const [l, setL] = useState(limit ? String(limit) : "");
  const [cl, setCl] = useState(currentLimit ? String(currentLimit) : "");
  const [busy, setBusy] = useState(false);
  return (
    <div className="mt-2 rounded-lg bg-night-deep p-2">
      <p className="text-[12px] text-night-sub">
        Choose what the user sees in the notification. Ask a fee to re-process (₹0 = no fee)
        {fee ? ` · current ₹${fee}` : ""}
      </p>
      <ReasonFields
        reason={r}
        setReason={setR}
        limit={l}
        setLimit={(x) => {
          setL(x);
          const t = LIMIT_TIERS.find((t) => t.limit === Number(x));
          if (t) setV(String(t.fee));
        }}
        currentLimit={cl}
        setCurrentLimit={setCl}
      />
      <div className="mt-1.5 flex gap-2">
        <input
          inputMode="numeric"
          value={v}
          onChange={(e) => setV(e.target.value.replace(/\D/g, "").slice(0, 6))}
          placeholder="Fee ₹ e.g. 50"
          className="h-9 flex-1 rounded-lg bg-night-tile px-2 text-[14px] text-night-text outline-none"
        />
        <button
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await set({ data: { id, fee: Number(v || 0), reason: r, limit: r === "limit" ? Number(l || 0) : undefined, currentLimit: r === "limit" ? Number(cl || 0) : undefined } });
              toast.success("Fee saved");
              qc.invalidateQueries({ queryKey: ["admin-tx"] });
            } catch (e) {
              toast.error((e as Error).message);
            } finally {
              setBusy(false);
            }
          }}
          className="h-9 rounded-lg bg-brand-yellow px-3 text-[13px] font-bold text-night-deep disabled:opacity-50"
        >
          Set fee
        </button>
      </div>
    </div>
  );
}

function Requests({ utrOnly = false }: { utrOnly?: boolean }) {
  const qc = useQueryClient();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [fees, setFees] = useState<Record<string, string>>({});
  const [reasons, setReasons] = useState<Record<string, "bank" | "limit">>({});
  const [limits, setLimits] = useState<Record<string, string>>({});
  const [curLimits, setCurLimits] = useState<Record<string, string>>({});
  const decide = useServerFn(adminDecide);
  const [page, setPage] = useState(0);
  const queryKey = ["admin-tx", utrOnly, page];
  const { data, isPending, isError, refetch } = useQuery({
    queryKey,
    staleTime: 0,
    refetchInterval: 15_000,
    queryFn: () => loadAdminRequests(supabase, utrOnly, page),
  });
  const rows = data?.rows ?? [];
  const shown = rows;
  if (isPending)
    return (
      <p role="status" className="py-10 text-center text-night-sub">
        Loading requests...
      </p>
    );
  if (isError && !data)
    return (
      <div role="alert" className="text-night-sub">
        Could not load payment requests.{" "}
        <Button
          variant="ghost"
          onClick={() => {
            void refetch();
          }}
        >
          Retry
        </Button>
      </div>
    );
  return (
    <div className="space-y-2.5">
      {isError && (
        <div role="alert" className="text-night-sub">
          Could not refresh requests.{" "}
          <Button
            variant="ghost"
            onClick={() => {
              void refetch();
            }}
          >
            Retry
          </Button>
        </div>
      )}
      {!shown.length && (
        <p className="py-10 text-center text-night-sub">
          {utrOnly ? "No UTR payments waiting for verification." : "No requests on this page."}
        </p>
      )}
      {utrOnly && (
        <p className="rounded-lg bg-night-tile p-2.5 text-[12px] text-night-sub">
          Payments submitted with a UTR number. Match each UTR in your bank/UPI app, then Approve
          (credit) or Reject (not credited).
        </p>
      )}
      {shown.map((r) => (
        <div key={r.id} className="rounded-xl bg-night-tile p-3">
          <div className="flex items-center justify-between">
            <span
              className={`text-[13px] font-bold uppercase ${r.kind === "deposit" ? "text-brand-green" : "text-brand-orange"}`}
            >
              {r.kind}
            </span>
            <span className="text-[12px] text-night-sub">
              {new Date(r.created_at).toLocaleString("en-IN")}
            </span>
          </div>
          <div className="mt-1 flex items-center justify-between text-night-text">
            <span>+91 {(r.profiles as { phone: string } | null)?.phone}</span>
            <span className="text-[18px] font-bold">{formatINR(Number(r.amount))}</span>
          </div>
          {r.details &&
            (() => {
              const d = r.details as {
                name?: string;
                account?: string;
                ifsc?: string;
                utr?: string;
                upi?: string;
                ref?: string;
                aadhaar?: string;
              };
              return (
                <div className="mt-1.5 rounded-lg bg-night-deep p-2 text-[13px] text-night-text">
                  {d.utr ? (
                    <>
                      {d.ref && (
                        <p className="font-semibold text-brand-yellow">Withdrawal fee payment</p>
                      )}
                      <p>
                        UTR: <b>{d.utr}</b>{" "}
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(d.utr!);
                            toast.success("UTR copied");
                          }}
                          className="ml-1 rounded bg-night-tile px-1.5 text-[11px] text-brand-yellow"
                        >
                          Copy
                        </button>
                      </p>
                      <p className="text-[11px] text-night-dim">
                        Match this UTR in your bank/UPI app before approving.
                      </p>
                      <p>Paid to: {d.upi}</p>
                      {d.aadhaar && (
                        <button
                          type="button"
                          onClick={async () => {
                            const w = window.open("", "_blank");
                            const { data: s } = await supabase.storage
                              .from("kyc")
                              .createSignedUrl(d.aadhaar!, 300);
                            if (s?.signedUrl && w) w.location.href = s.signedUrl;
                            else {
                              w?.close();
                              toast.error("Could not open photo");
                            }
                          }}
                          className="mt-1 rounded bg-night-tile px-2 py-0.5 text-[12px] font-semibold text-brand-yellow"
                        >
                          View uploaded photo
                        </button>
                      )}
                    </>
                  ) : (
                    <>
                      <p>Name: {d.name}</p>
                      <p>A/c: {d.account}</p>
                      <p>IFSC: {d.ifsc}</p>
                    </>
                  )}
                </div>
              );
            })()}
          <div className="mt-1 text-[12px] text-night-sub">
            {r.method} ·{" "}
            {r.status === "pending" ? "Processing" : r.status === "approved" ? "Success" : "Failed"}
          </div>
          {r.kind === "withdraw" && r.status === "rejected" && (
            <FeeBox
              key={`${r.id}-${(r.details as { fee?: number } | null)?.fee ?? 0}`}
              id={r.id}
              fee={(r.details as { fee?: number } | null)?.fee}
              reason={(r.details as { reason?: string } | null)?.reason}
              limit={(r.details as { limit?: number } | null)?.limit}
              currentLimit={(r.details as { current_limit?: number } | null)?.current_limit}
            />
          )}
          {r.status === "pending" && r.kind === "withdraw" && (
            <div className="mt-2 rounded-lg border border-brand-yellow/40 bg-night-deep p-2">
              <p className="text-[12px] text-brand-yellow">
                Fee to ask if you Reject (optional) · choose what the user sees
              </p>
              <ReasonFields
                reason={reasons[r.id] ?? "bank"}
                setReason={(x) => setReasons({ ...reasons, [r.id]: x })}
                limit={limits[r.id] ?? ""}
                setLimit={(x) => {
                  setLimits({ ...limits, [r.id]: x });
                  const t = LIMIT_TIERS.find((t) => t.limit === Number(x));
                  if (t) setFees({ ...fees, [r.id]: String(t.fee) });
                }}
                currentLimit={curLimits[r.id] ?? ""}
                setCurrentLimit={(x) => setCurLimits({ ...curLimits, [r.id]: x })}
              />
              <input
                inputMode="numeric"
                value={fees[r.id] ?? ""}
                onChange={(e) =>
                  setFees({ ...fees, [r.id]: e.target.value.replace(/\D/g, "").slice(0, 6) })
                }
                placeholder="Fee ₹ e.g. 50"
                className="mt-1.5 h-9 w-full rounded-lg bg-night-tile px-2 text-[14px] text-night-text outline-none"
              />
            </div>
          )}
          {r.status === "pending" && (
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              {[true, false].map((ok) => (
                <button
                  key={String(ok)}
                  className={`h-10 rounded-[10px] text-[14px] font-semibold text-night-text disabled:opacity-50 ${ok ? "bg-brand-green" : "bg-brand-red"}`}
                  disabled={busyId === r.id}
                  onClick={async () => {
                    if (busyId) return;
                    setBusyId(r.id);
                    await qc.cancelQueries({ queryKey });
                    const previous = qc.getQueryData(queryKey);
                    qc.setQueryData(queryKey, (old: typeof data) =>
                      old
                        ? {
                            ...old,
                            rows: old.rows.map((x) =>
                              x.id === r.id ? { ...x, status: ok ? "approved" : "rejected" } : x,
                            ),
                          }
                        : old,
                    );
                    try {
                      await decide({
                        data: {
                          id: r.id,
                          approve: ok,
                          fee: ok ? undefined : Number(fees[r.id] || 0),
                          reason: ok ? undefined : (reasons[r.id] ?? "bank"),
                          limit: ok || (reasons[r.id] ?? "bank") !== "limit" ? undefined : Number(limits[r.id] || 0),
                          currentLimit: ok || (reasons[r.id] ?? "bank") !== "limit" ? undefined : Number(curLimits[r.id] || 0),
                        },
                      });
                      toast.success(ok ? "Approved" : "Rejected");
                    } catch (err) {
                      qc.setQueryData(queryKey, previous);
                      toast.error((err as Error).message);
                    } finally {
                      setBusyId(null);
                      qc.invalidateQueries({ queryKey: ["admin-tx"] });
                      qc.invalidateQueries({ queryKey: ["admin-users"] });
                    }
                  }}
                >
                  {ok ? "Approve" : "Reject"}
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
      <div className="flex items-center justify-between gap-2 text-sm text-night-sub">
        <Button variant="ghost" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
          Previous
        </Button>
        <span>Page {page + 1}</span>
        <Button
          variant="ghost"
          disabled={(page + 1) * REQUEST_PAGE_SIZE >= (data?.total ?? 0)}
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}

function MegaSettings() {
  const qc = useQueryClient();
  const { data: map = {} } = useQuery(megaQuery);
  const { data: up = [] } = useQuery({
    queryKey: ["admin-upcoming"],
    staleTime: 300_000,
    queryFn: () => getLiveMatches().catch(() => [] as Match[]),
  });
  const [edit, setEdit] = useState<Record<string, string>>({});
  const [matchSearch, setMatchSearch] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const seen = new Set<string>();
  const list = [...up, ...sampleUpcoming]
    .filter((m) => !m.footer && (m.start ?? 0) > Date.now() - 6 * 3600_000)
    .filter((m) => {
      const k = megaKey(m);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .sort((x, y) => (x.start ?? 0) - (y.start ?? 0));
  const save = async (k: string, v: string) => {
    const next = { ...map };
    const val = v.trim();
    if (val) next[k] = val.startsWith("₹") ? val : `₹${val}`;
    else delete next[k];
    setBusy(k);
    const { error } = await supabase
      .from("app_settings")
      .update({ match_megas: next, updated_at: new Date().toISOString() })
      .eq("id", 1);
    setBusy(null);
    if (error) return toast.error("Could not save Mega.");
    toast.success(val ? "Mega updated." : "Mega reset to automatic.");
    setEdit((e) => {
      const c = { ...e };
      delete c[k];
      return c;
    });
    qc.invalidateQueries({ queryKey: ["match-megas"] });
    return undefined;
  };
  const when = (m: Match) =>
    m.start
      ? new Date(m.start).toLocaleString("en-GB", {
          day: "2-digit",
          month: "short",
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
          timeZone: "Asia/Kolkata",
        })
      : `${m.day} ${m.time}`;
  return (
    <div className="space-y-2">
      <p className="text-[14px] text-night-sub">
        Set the Mega for any match, e.g. "40 Lakhs" or "1.5 Crore". Leave empty and save to use the
        automatic Mega.
      </p>
      <MatchSearch value={matchSearch} onChange={setMatchSearch} />
      {list
        .filter((m) => matchesSearch(m, matchSearch))
        .map((m) => {
          const k = megaKey(m);
          const v = edit[k] ?? map[k] ?? "";
          return (
            <div key={k} className="rounded-xl border border-night-line bg-night-tile p-3">
              <div className="flex justify-between text-[14px] text-night-text">
                <b>
                  {m.a.code} vs {m.b.code}
                </b>
                <span className="text-night-sub">{when(m)}</span>
              </div>
              <p className="text-[12px] text-night-sub">
                {m.format} · {m.league} · Now: {map[k] || m.prize || "soon"}
              </p>
              <div className="mt-2 flex gap-2">
                <input
                  value={v}
                  onChange={(e) => setEdit({ ...edit, [k]: e.target.value })}
                  placeholder="e.g. 40 Lakhs"
                  className={field}
                />
                <button
                  disabled={busy === k}
                  onClick={() => save(k, v)}
                  className="h-11 shrink-0 rounded-[10px] bg-brand-yellow px-4 font-semibold text-night disabled:opacity-60"
                >
                  {busy === k ? "..." : "Save"}
                </button>
              </div>
            </div>
          );
        })}
    </div>
  );
}

function LiveBoardSettings() {
  const qc = useQueryClient();
  const saveLeaderboard = useServerFn(adminSaveLeaderboard);
  const { data } = useQuery(liveBoardQuery);
  const { data: up = [] } = useQuery({
    queryKey: ["admin-upcoming"],
    staleTime: 300_000,
    queryFn: () => getLiveMatches().catch(() => [] as Match[]),
  });
  const { data: done = [] } = useQuery({
    queryKey: ["admin-completed"],
    staleTime: 300_000,
    queryFn: () => getCompletedMatches(),
  });
  const [matchSearch, setMatchSearch] = useState("");
  const seen = new Set<string>();
  const matchList = [...up, ...done]
    .filter((m) => {
      const k = megaKey(m);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .sort(
      (x, y) =>
        // Live first, then upcoming soonest-first, then completed newest-first.
        Number(y.time === "Live") - Number(x.time === "Live") ||
        Number(done.includes(x)) - Number(done.includes(y)) ||
        (done.includes(x) ? (y.start ?? 0) - (x.start ?? 0) : (x.start ?? 0) - (y.start ?? 0)),
    );
  const [mk, setMk] = useState("");
  const [f, setF] = useState<LiveBoard | null>(null);
  const [busy, setBusy] = useState(false);
  const cur = applyBoard(mk ? boardFor(data, mk) : data);
  const v: LiveBoard = f ?? {
    prize: cur.prize,
    entry: cur.entry,
    totalTeams: cur.totalTeams,
    rows: cur.leaderboard,
  };
  const selectedMatch = matchList.find((m) => megaKey(m) === mk);
  const apiId = selectedMatch && /^[0-9a-f-]{30,}$/i.test(selectedMatch.id) ? selectedMatch.id : "";
  const { data: points = [], isFetching: loadingPoints } = useQuery({
    queryKey: ["match-points", apiId],
    enabled: !!apiId,
    staleTime: 15_000,
    refetchInterval: 20_000,
    queryFn: () => getMatchPoints({ data: { id: apiId } }),
  });
  const rows: BoardRow[] = v.rows ?? [];
  const setRow = (i: number, patch: Partial<BoardRow>) =>
    setF({ ...v, rows: rows.map((r, j) => (j === i ? { ...r, ...patch } : r)) });
  const save = async () => {
    if (!mk) return toast.error("Select a match first.");
    if (rows.some((r) => teamPoints(r, [{ name: "validation", pts: 0 }]) === null))
      return toast.error(
        "Each team needs 11 different players, a captain and a different vice-captain.",
      );
    setBusy(true);
    try {
      await saveLeaderboard({ data: { key: mk, board: v } });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save leaderboard.");
      return;
    } finally {
      setBusy(false);
    }
    toast.success("Leaderboard updated.");
    setF(null);
    qc.invalidateQueries({ queryKey: ["live-board"] });
    return undefined;
  };
  const lbl = "text-[12px] text-night-sub";
  return (
    <div className="space-y-3">
      <MatchSearch value={matchSearch} onChange={setMatchSearch} />
      <label className={lbl}>
        Match
        <select
          value={mk}
          onChange={(e) => {
            setMk(e.target.value);
            setF(null);
          }}
          className={field}
        >
          <option value="">Select match</option>
          {matchList
            .filter((m) => matchesSearch(m, matchSearch) || megaKey(m) === mk)
            .map((m) => {
              const k = megaKey(m);
              return (
                <option key={k} value={k}>
                  {m.time === "Live" ? "🔴 LIVE · " : ""}
                  {m.a.code} vs {m.b.code} · {m.day} {m.time}
                  {data?.matches?.[k] ? " ✓" : ""}
                </option>
              );
            })}
        </select>
      </label>
      {!mk && <p className="text-[13px] text-night-sub">No match selected</p>}
      {mk && (
        <p className="text-[13px] text-night-sub">
          {loadingPoints
            ? "Refreshing API points…"
            : points.length
              ? `${points.length} players · API points available`
              : "Waiting for player points from API"}
        </p>
      )}
      <div className="grid grid-cols-3 gap-2">
        <label className={lbl}>
          Mega
          <input
            value={v.prize ?? ""}
            onChange={(e) => setF({ ...v, prize: e.target.value })}
            className={field}
          />
        </label>
        <label className={lbl}>
          Entry
          <input
            value={v.entry ?? ""}
            onChange={(e) => setF({ ...v, entry: e.target.value })}
            className={field}
          />
        </label>
        <label className={lbl}>
          Total teams
          <input
            value={v.totalTeams ?? ""}
            onChange={(e) => setF({ ...v, totalTeams: e.target.value })}
            className={field}
          />
        </label>
      </div>
      {rows.map((r, i) => (
        <div
          key={i}
          className={`rounded-xl border p-2 ${r.me ? "border-brand-yellow" : "border-night-line"} bg-night-tile`}
        >
          <div className="grid grid-cols-3 gap-2">
            <label className={lbl}>
              User
              <input
                value={r.u ?? ""}
                onChange={(e) => setRow(i, { u: e.target.value })}
                className={field}
              />
            </label>
            <label className={lbl}>
              Team
              <input
                value={r.t ?? ""}
                onChange={(e) => setRow(i, { t: e.target.value })}
                placeholder="T3"
                className={field}
              />
            </label>
            <label className={lbl}>
              Code
              <input
                value={r.code ?? ""}
                onChange={(e) => setRow(i, { code: e.target.value.toUpperCase() })}
                placeholder="KSY4D"
                className={field}
              />
            </label>
          </div>
          <label className={`${lbl} mt-2 block`}>
            Players ({r.players?.length ?? 0}/11)
            <textarea
              aria-label={`Players for team ${i + 1}`}
              value={(r.players ?? []).join("\n")}
              onChange={(e) =>
                setRow(i, {
                  players: e.target.value
                    .split("\n")
                    .map((n) => n.trim())
                    .filter(Boolean),
                })
              }
              rows={4}
              className={`${field} h-auto py-2`}
            />
          </label>
          {points.length > 0 && (
            <select
              aria-label={`Add player to team ${i + 1}`}
              value=""
              className={`${field} mt-2`}
              onChange={(e) => {
                if (e.target.value && !r.players?.includes(e.target.value))
                  setRow(i, { players: [...(r.players ?? []), e.target.value] });
              }}
            >
              <option value="">Add API player</option>
              {points
                .filter((p) => !r.players?.includes(p.name))
                .map((p) => (
                  <option key={p.name} value={p.name}>
                    {p.name} · {p.pts} pts
                  </option>
                ))}
            </select>
          )}
          <div className="mt-2 grid grid-cols-2 gap-2">
            <label className={lbl}>
              Captain ×2
              <select
                className={field}
                value={r.captain ?? ""}
                onChange={(e) => setRow(i, { captain: e.target.value })}
              >
                <option value="">Select captain</option>
                {(r.players ?? []).map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </label>
            <label className={lbl}>
              Vice-captain ×1.5
              <select
                className={field}
                value={r.viceCaptain ?? ""}
                onChange={(e) => setRow(i, { viceCaptain: e.target.value })}
              >
                <option value="">Select vice-captain</option>
                {(r.players ?? [])
                  .filter((p) => p !== r.captain)
                  .map((p) => (
                    <option key={p}>{p}</option>
                  ))}
              </select>
            </label>
          </div>
          <p className="mt-2 text-[13px] text-brand-green">
            {teamPoints(r, points) === null ? "Points pending" : `${teamPoints(r, points)} pts`} ·
            Rank automatic
          </p>
          <div className="mt-2 flex items-center justify-between text-[13px] text-night-text">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={!!r.me}
                onChange={(e) => setRow(i, { me: e.target.checked })}
              />{" "}
              Yellow strip
            </label>
            <Button
              variant="ghost"
              size="icon"
              title="Remove team"
              aria-label={`Remove team ${i + 1}`}
              onClick={() => setF({ ...v, rows: rows.filter((_, j) => j !== i) })}
              className="text-brand-red"
            >
              <Trash2 />
            </Button>
          </div>
        </div>
      ))}
      <Button
        disabled={!mk}
        variant="outline"
        onClick={() =>
          setF({
            ...v,
            rows: [
              ...rows,
              { u: "User", t: `T${rows.length + 1}`, code: "", players: [], me: true },
            ],
          })
        }
        className="h-11 w-full border-brand-yellow text-brand-yellow"
      >
        <Plus /> Add team
      </Button>
      <Button
        disabled={busy || !mk}
        onClick={save}
        className="h-11 w-full bg-brand-yellow font-semibold text-night"
      >
        <Save />
        {busy ? "Saving..." : "Save leaderboard"}
      </Button>
    </div>
  );
}

function BannerSettings() {
  const qc = useQueryClient();
  const { data: on = false } = useQuery(bannersQuery);
  const [busy, setBusy] = useState(false);
  const toggle = async () => {
    setBusy(true);
    const { error } = await supabase
      .from("app_settings")
      .update({ banners_on: !on, updated_at: new Date().toISOString() })
      .eq("id", 1);
    setBusy(false);
    if (error) return toast.error("Could not update banner.");
    toast.success(!on ? "Banner is now shown on Home." : "Banner hidden from Home.");
    qc.invalidateQueries({ queryKey: ["banners-on"] });
    return undefined;
  };
  return (
    <div className="space-y-3">
      <p className="text-[14px] text-night-sub">
        Promo banner on Home (Pakistan / Champions Club). Turn it on only when you need it.
      </p>
      <p className="text-[15px] text-night-text">
        Status:{" "}
        <b className={on ? "text-brand-green" : "text-brand-red"}>{on ? "Shown" : "Hidden"}</b>
      </p>
      <button
        disabled={busy}
        onClick={toggle}
        className="h-11 w-full rounded-[10px] bg-brand-yellow font-semibold text-night disabled:opacity-60"
      >
        {busy ? "Saving..." : on ? "Hide banner" : "Show banner"}
      </button>
    </div>
  );
}

function matchesSearch(m: Match, query: string) {
  const text =
    `${m.a.code} ${m.a.name} ${m.b.code} ${m.b.name} ${m.league} ${m.format} ${m.day} ${m.time} ${m.start ? new Date(m.start).toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata" }) : ""}`.toLowerCase();
  return query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .every((word) => text.includes(word));
}
function MatchSearch({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div className="relative">
      <Search className="absolute left-3 top-3 h-5 w-5 text-night-sub" />
      <input
        aria-label="Search matches"
        className={`${field} pl-10`}
        placeholder="Search team, league or date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
