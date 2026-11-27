import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ChevronRight, IdCard, Smartphone } from "lucide-react";
import { TopHeader } from "@/components/come/TopHeader";
import { CategoryBar } from "@/components/come/CategoryBar";
import { useProfile } from "@/hooks/use-profile";
import { useSavedBank } from "@/hooks/use-saved-bank";
import { maskBankAccount } from "@/lib/saved-bank";

export const Route = createFileRoute("/_authenticated/account")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Account – Come Sports" },
      {
        name: "description",
        content: "Your Come Sports profile, linked mobile number and security settings.",
      },
      { property: "og:title", content: "Account – Come Sports" },
      { property: "og:description", content: "Profile and security settings." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Account,
});

const card = "rounded-2xl bg-night-tile px-4";

function Account() {
  const { data: me } = useProfile();
  const { bank } = useSavedBank(me?.id);
  const [incog, setIncog] = useState(false);
  useEffect(() => {
    setIncog(localStorage.getItem("come-incognito") === "1");
  }, []);
  const phone = me?.phone ?? "";
  const masked = phone.length >= 7 ? `${phone.slice(0, 3)}****${phone.slice(-4)}` : phone;
  const support = () => toast("Please contact Customer Support to change this.");
  return (
    <div className="min-h-screen bg-night pb-10 font-mont text-night-text">
      <TopHeader />
      <CategoryBar />
      <div className="px-3 pt-5">
        <div className={`${card} flex h-16 items-center gap-3`}>
          <IdCard className="h-6 w-6 text-night-sub" />
          <span className="text-[17px]">Account</span>
        </div>

        <p className="mb-3 mt-5 text-[15px] text-night-sub">Personal Info</p>
        <div className={`${card} py-2`}>
          <div className="flex h-16 items-center justify-between">
            <span className="text-[16px]">Profile Picture</span>
            <span className="flex h-9 w-9 items-end justify-center rounded-lg bg-night pb-1.5">
              <span className="h-4 w-5 rounded-full bg-brand-teal" />
            </span>
          </div>
          <div className="flex h-16 items-center justify-between">
            <span className="text-[16px]">Username</span>
            <span className="flex items-center gap-3">
              <span className="break-all text-[16px]">{me?.username}</span>
              <span className="flex flex-col items-end">
                <button
                  onClick={() => toast("Username editing unlocks from VIP2")}
                  className="rounded bg-brand-teal px-4 py-0.5 text-[14px] font-semibold"
                >
                  Edit
                </button>
                <span className="text-[11px] text-night-sub">From VIP2</span>
              </span>
            </span>
          </div>
        </div>

        <p className="mt-5 text-[15px] text-night-sub">Link to Account</p>
        <p className="mb-3 text-[13px] text-night-sub/70">
          After linking, you can log in with your mobile number.
        </p>
        <div className={`${card} py-1`}>
          <div className="flex h-14 items-center gap-3">
            <Smartphone className="h-5 w-5 text-night-sub" />
            <span className="text-[16px]">Mobile No.</span>
            <span className="ml-auto text-[16px]">{masked}</span>
          </div>
          <button onClick={support} className="flex h-14 w-full items-center pl-8 text-[16px]">
            E-mail
            <span className="ml-auto text-[15px] text-night-sub">Not added</span>
            <ChevronRight className="ml-2 h-5 w-5 text-night-sub" />
          </button>
        </div>

        <p className="mb-3 mt-5 text-[15px] text-night-sub">Security Settings</p>
        <div className={`${card} py-1`}>
          <button onClick={support} className="flex h-14 w-full items-center text-[16px]">
            Set Password <ChevronRight className="ml-auto h-5 w-5 text-night-sub" />
          </button>
          <Link to="/withdraw" className="flex h-14 w-full items-center text-[16px]">
            My Bank Cards{" "}
            <span className="ml-auto text-[15px] text-night-sub">
              {bank ? maskBankAccount(bank.account) : "Not added"}
            </span>
            <ChevronRight className="ml-2 h-5 w-5 text-night-sub" />
          </Link>
          <Link to="/deposit-crypto" className="flex h-14 w-full items-center text-[16px]">
            My Web3 Wallet <span className="ml-auto text-[15px] text-night-sub">USDT</span>
            <ChevronRight className="ml-2 h-5 w-5 text-night-sub" />
          </Link>
          <div className="py-3">
            <div className="flex items-center text-[16px]">
              Broadcast Incognito
              <button
                aria-label="Toggle incognito"
                onClick={() => {
                  const v = !incog;
                  setIncog(v);
                  localStorage.setItem("come-incognito", v ? "1" : "0");
                }}
                className={`ml-auto h-7 w-12 rounded-full p-0.5 ${incog ? "bg-brand-teal" : "bg-night"}`}
              >
                <span
                  className={`block h-6 w-6 rounded-full bg-night-sub transition ${incog ? "translate-x-5 bg-night-text" : ""}`}
                />
              </button>
            </div>
            <p className="mt-1 text-[13px] text-night-sub">
              Enabling this will hide your profile picture and nickname in broadcast content.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
