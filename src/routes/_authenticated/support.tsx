import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { X, Ticket, HandCoins, Wallet, CreditCard, ClipboardList, Flame, ChevronDown } from "lucide-react";

export const Route = createFileRoute("/_authenticated/support")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Customer Center – Come Sports" },
      { name: "description", content: "Self-service tools and answers about deposits, withdrawals and your account." },
      { property: "og:title", content: "Customer Center – Come Sports" },
      { property: "og:description", content: "Help with deposits, withdrawals and your account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Support,
});

const FAQ: Record<string, [string, string][]> = {
  Deposit: [
    ["Deposit Arrival Time", "Most deposits are credited within 5–30 minutes after your UTR number is verified."],
    ["Deposit Not Credited", "Check that you paid the exact amount and submitted the correct 12-digit UTR. Your request stays in Processing until it is verified."],
    ["Deposit Still Pending", "Verification can take longer at busy times. You can track the status in Transactions."],
    ["Deposit Failed", "A deposit fails when the payment cannot be matched with your UTR. Make a new deposit with the correct details."],
    ["Unable to Deposit", "Make sure your UPI app is working and you pay before the countdown ends. Then submit your UTR."],
  ],
  Withdraw: [
    ["Withdrawal Arrival Time", "Approved withdrawals usually reach your bank within 24 hours."],
    ["Withdrawal Failed", "If your bank cannot process the transfer, the amount is returned to your balance. Open the withdrawal in Transactions for details."],
    ["Withdrawable Amount", "You can only withdraw from your Winning balance."],
  ],
  "Bank & Mobile": [
    ["Change Bank Account", "Enter new bank details on the Withdraw page. They are used for your next withdrawal."],
    ["Change Mobile Number", "Please contact support to change your registered mobile number."],
  ],
  General: [
    ["Forgot Password", "Please contact support to reset your password."],
    ["Is my money safe?", "Yes. Every deposit and withdrawal is reviewed and recorded."],
  ],
};

function Support() {
  const router = useRouter();
  const [tab, setTab] = useState("Deposit");
  const tools = [
    { label: "My Tickets", Icon: Ticket, to: null },
    { label: "Withdraw", Icon: HandCoins, to: "/withdraw" },
    { label: "Deposit", Icon: Wallet, to: "/deposit" },
    { label: "Bank Card", Icon: CreditCard, to: "/account" },
    { label: "Settlement", Icon: ClipboardList, to: "/transactions" },
  ] as const;
  const tile = "flex h-[72px] flex-col items-center justify-center gap-1 rounded-xl bg-brand-teal/20 text-[14px] text-night-sub";
  return (
    <div className="min-h-screen bg-sheet pb-28 font-mont text-night-text">
      <div className="sticky top-0 z-30 flex h-16 items-center border-b border-night-line bg-sheet px-4">
        <h1 className="text-[20px] font-bold">Customer Center</h1>
        <span className="ml-auto mr-4 rounded-lg bg-night px-3 py-1.5 text-[14px]">EN</span>
        <button aria-label="Close" onClick={() => router.history.back()}><X className="h-6 w-6" /></button>
      </div>
      <div className="px-3">
        <p className="mb-3 mt-4 text-[17px]">Self-service tools</p>
        <div className="grid grid-cols-3 gap-3">
          {tools.map(({ label, Icon, to }) => to
            ? <Link key={label} to={to} className={tile}><Icon className="h-7 w-7" />{label}</Link>
            : <button key={label} onClick={() => toast("You have no tickets yet")} className={tile}><Icon className="h-7 w-7" />{label}</button>)}
        </div>
        <p className="mb-3 mt-6 text-[17px]">Help center</p>
        <div className="flex gap-2 overflow-x-auto">
          {Object.keys(FAQ).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`h-10 shrink-0 rounded-xl px-4 text-[14px] ${tab === t ? "bg-brand-teal text-night-text" : "bg-night-tile text-night-sub"}`}>{t}</button>
          ))}
        </div>
        <div className="mt-3 rounded-2xl bg-night px-4">
          {FAQ[tab]!.map(([q, a], i) => (
            <details key={q} className="group border-b border-night-line last:border-0">
              <summary className="flex h-14 cursor-pointer list-none items-center gap-2 text-[15px]">
                {i < 3 ? <Flame className="h-4 w-4 text-brand-orange" /> : <span className="w-4" />}
                {i + 1}. {q}<ChevronDown className="ml-auto h-4 w-4 text-night-sub transition group-open:rotate-180" />
              </summary>
              <p className="pb-4 text-[14px] leading-relaxed text-night-sub">{a}</p>
            </details>
          ))}
        </div>
      </div>
      <div className="fixed bottom-0 left-1/2 grid w-full max-w-[430px] -translate-x-1/2 grid-cols-2 gap-3 rounded-t-2xl bg-sheet p-3">
        <Link to="/help" className="flex h-12 items-center justify-center rounded-xl bg-night-tile text-[16px] font-bold">Suggestion</Link>
        <button onClick={() => toast("Live Chat is coming soon")} className="h-12 rounded-xl bg-brand-teal text-[16px] font-bold">Live Chat</button>
      </div>
    </div>
  );
}
