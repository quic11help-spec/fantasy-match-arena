import { useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Headset, PhoneCall, ShieldAlert } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useProfile } from "@/hooks/use-profile";
import { normalizeHeadOfficePhone } from "@/lib/account-safety";

/** Shows the official suspension notice after OTP while preserving the account's records. */
export function AccountSuspensionGate({ children }: { children: ReactNode }) {
  const { data } = useProfile();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);
  const suspended = Boolean(data?.suspended);
  const { data: settings } = useQuery({
    queryKey: ["head-office-contact"],
    enabled: suspended,
    queryFn: async () => (await supabase.from("app_settings").select("head_office_phone").eq("id", 1).maybeSingle()).data,
  });
  const phone = normalizeHeadOfficePhone(settings?.head_office_phone);

  useEffect(() => {
    if (!suspended) setSigningOut(false);
  }, [suspended]);

  if (suspended) {
    return (
      <main className="flex min-h-screen flex-col bg-night px-7 pb-8 pt-16 font-mont text-night-text">
        <div className="mx-auto flex w-full max-w-[360px] flex-1 flex-col justify-center">
          <div className="flex size-16 items-center justify-center rounded-2xl border border-brand-red/30 bg-brand-red/10">
            <ShieldAlert className="size-8 text-brand-red" aria-hidden="true" />
          </div>
          <p className="mt-7 text-[12px] font-bold uppercase tracking-[0.16em] text-brand-red">Account access restricted</p>
          <h1 className="mt-2 text-[28px] font-bold leading-tight">Your account has been suspended</h1>
          <p className="mt-4 text-[15px] leading-6 text-night-sub">
            We have temporarily paused access after detecting suspicious activity. This helps protect your account and other players.
          </p>
          <div className="mt-6 rounded-xl border border-night-line bg-night-tile p-4">
            <div className="flex items-start gap-3">
              <Headset className="mt-0.5 size-5 shrink-0 text-brand-teal" aria-hidden="true" />
              <div>
                <p className="text-[14px] font-semibold">Contact Head Office</p>
                <p className="mt-1 text-[13px] leading-5 text-night-sub">
                  Please contact Head Office to review your account and complete the verification process.
                </p>
              </div>
            </div>
            <a
              href={phone ? `tel:+${phone}` : undefined}
              aria-disabled={!phone}
              className={`mt-4 flex h-12 items-center justify-center gap-2 rounded-[10px] text-[15px] font-bold ${phone ? "bg-brand-teal text-night-text" : "cursor-not-allowed bg-brand-teal-off text-brand-teal-off-text"}`}
              onClick={(event) => { if (!phone) event.preventDefault(); }}
            >
              <PhoneCall className="size-5" aria-hidden="true" />
              Contact Head Office
            </a>
            <p className="mt-2 text-center text-[12px] text-night-sub">
              {phone ? `+${phone}` : "Head Office contact number is being updated."}
            </p>
          </div>
          <p className="mt-5 text-center text-[12px] leading-5 text-night-sub">
            Your wallet balance, teams and transaction history remain preserved.
          </p>
          <button
            className="mx-auto mt-6 h-10 px-4 text-[13px] font-semibold text-night-sub"
            disabled={signingOut}
            onClick={async () => {
              setSigningOut(true);
              await supabase.auth.signOut({ scope: "local" });
              navigate({ to: "/" });
            }}
          >
            {signingOut ? "Signing out..." : "Back to login"}
          </button>
        </div>
      </main>
    );
  }
  return children;
}
