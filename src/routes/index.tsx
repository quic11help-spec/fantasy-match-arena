import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { liveMatchesQuery, completedMatchesQuery } from "@/lib/match-queries";
import { ChevronLeft, ShieldCheck, X } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { sendLoginOtp, verifyLoginOtp } from "@/lib/otp.functions";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import topRef from "@/assets/login-top-ref.webp.asset.json";
import { supabase } from "@/integrations/supabase/client";
import { isValidPhone } from "@/lib/phone";
import { IndiaFlag } from "@/components/come/IndiaFlag";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Come Sports – Login" },
      { name: "description", content: "Come With Trust. No.1 real-money fantasy cricket. Login with your mobile number." },
      { property: "og:title", content: "Come Sports – Login" },
      { property: "og:description", content: "Come With Trust. No.1 real-money fantasy cricket." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Login,
});

function Login() {
  const [phone, setPhone] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [code, setCode] = useState("");
  const [left, setLeft] = useState(0);
  const [sent, setSent] = useState(false);
  const sendOtp = useServerFn(sendLoginOtp);
  const checkOtp = useServerFn(verifyLoginOtp);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const router = useRouter();
  const qc = useQueryClient();
  const [checking, setChecking] = useState(true);
  const ready = step === "phone" ? isValidPhone(phone) : code.length === 6;

  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);

  async function requestOtp() {
    if (busy) return;
    setBusy(true);
    setCode("");
    setSent(false);
    const r = await sendOtp({ data: { phone } }).catch(() => ({ ok: false as const, error: "Could not send code. Try again." }));
    setBusy(false);
    if (!r.ok) { toast.error(r.error); setLeft(0); return; }
    setStep("otp");
    setLeft(60);
    setSent(true); setTimeout(() => setSent(false), 2500);
  }

  async function verify(c: string) {
    setBusy(true);
    const r = await checkOtp({ data: { phone, code: c } }).catch(() => ({ ok: false as const, error: "Login failed. Try again." }));
    if (!r.ok) { setBusy(false); toast.error(r.error); return; }
    // Clear any leftover session from a previous account (account switching) before signing in.
    await supabase.auth.signOut({ scope: "local" }).catch(() => {});
    let error: unknown = null;
    for (let i = 0; i < 2; i++) {
      try {
        const res = await supabase.auth.verifyOtp({ token_hash: r.tokenHash, type: "magiclink" });
        error = res.error;
      } catch (e) { error = e; }
      if (!error) break;
      await new Promise((res) => setTimeout(res, 800));
    }
    if (error) { console.error("verifyOtp failed", error); setBusy(false); toast.error("Login failed. Please request a new code."); return; }
    finish();
  }

  function finish() {
    qc.removeQueries({
      predicate: (q) => q.queryKey[0] !== liveMatchesQuery.queryKey[0] && q.queryKey[0] !== completedMatchesQuery.queryKey[0],
    });
    navigate({ to: "/explore" });
  }

  // Already signed in (app reopened): skip the login screen and open Explore, like the original app.
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/explore", replace: true });
      else setChecking(false);
    });
  }, [navigate]);

  // Warm up the Explore page code + public match lists while the user types.
  useEffect(() => {
    router.preloadRoute({ to: "/explore" }).catch(() => {});
    qc.prefetchQuery(liveMatchesQuery).catch(() => {});
    qc.prefetchQuery(completedMatchesQuery).catch(() => {});
  }, [router, qc]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!ready || busy) return;
    if (step === "phone") return requestOtp();
    return verify(code);
  }

  if (checking) return <div className="min-h-screen bg-night" />;

  if (step === "otp") {
    return (
      <div className="login-screen otp-screen font-mont px-7 pt-6">
        <button type="button" aria-label="Back" onClick={() => setStep("phone")} className="text-night-sub">
          <ChevronLeft className="h-8 w-8" />
        </button>
        <h1 className="mt-[18px] text-[30px] font-bold leading-tight text-night-text">Enter Verification Code</h1>
        <p className="mt-6 text-[15px] text-night-sub">Your verification code has been sent to</p>
        <p className="mt-2 text-[16px] text-night-text">+91 {phone}</p>
        <form onSubmit={submit}>
          <div className={`mt-10 flex h-14 items-center gap-3 rounded-[10px] border px-4 ${code ? "otp-filled border-brand-teal" : "border-night-line"}`}>
            <ShieldCheck className="h-6 w-6 shrink-0 text-night-sub" />
            <input
              autoFocus
              inputMode="numeric"
              autoComplete="one-time-code"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="Verification code"
              className={`min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-night-sub ${code ? "text-ink caret-brand-teal" : "text-night-text"}`}
            />
            <span className={`h-6 border-l ${code ? "border-ink-grey" : "border-night-line"}`} />
            {left > 0 ? (
              <span className="w-10 text-right text-[15px] text-night-sub">{left}s</span>
            ) : (
              <button type="button" disabled={busy} onClick={requestOtp} className="text-[14px] font-semibold text-brand-teal">Resend</button>
            )}
          </div>
          <button
            type="submit"
            disabled={!ready || busy}
            className={`mt-9 h-12 w-full rounded-[10px] text-[17px] font-bold shadow-[inset_0_-3px_0_oklch(0.28_0.05_230)] transition-colors ${ready ? "bg-brand-teal text-night-text" : "bg-brand-teal-off text-brand-teal-off-text"}`}
          >
            {busy ? "Please wait..." : "Log In"}
          </button>
        </form>
        {sent && <p role="status" className="otp-sent-notice">Verification code sent.</p>}
      </div>
    );
  }

  return (
    <div className="login-screen relative min-h-screen font-mont">
      {/* Header + hero + "COME WITH TRUST" lockup cut 1:1 from the real app screen. */}
      <img src={topRef.url} alt="Come Sports — Come With Trust, No.1 real-money fantasy" width={1848} height={1620} className="block w-full" />

      <form className="px-7 pt-4" onSubmit={submit}>
        <div className="flex h-14 w-full items-center gap-2 rounded-[10px] border border-night-line px-4 focus-within:border-brand-teal">
          {phone.length === 10 && (
            <span className="flex shrink-0 items-center gap-1.5 text-[16px] text-night-text">
              <IndiaFlag size={20} />
              IN +91
            </span>
          )}
          <input
            inputMode="numeric"
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
            placeholder="Mobile No. (omit country code)"
            className={`min-w-0 flex-1 bg-transparent text-[16px] text-night-text placeholder:text-night-sub outline-none ${phone.length === 10 ? "pl-2" : ""}`}
          />
          {phone && (
            <button type="button" aria-label="Clear number" onClick={() => setPhone("")} className="shrink-0 text-night-sub">
              <X className="h-6 w-6" />
            </button>
          )}
        </div>
        <button
          type="submit"
          disabled={!ready || busy}
          className={`mt-9 h-12 w-full rounded-[10px] text-[17px] font-bold shadow-[inset_0_-3px_0_oklch(0.28_0.05_230)] transition-colors ${ready ? "bg-brand-teal text-night-text" : "bg-brand-teal-off text-brand-teal-off-text"}`}
        >
          {busy ? "Please wait..." : "Continue"}
        </button>
      </form>
    </div>
  );
}
