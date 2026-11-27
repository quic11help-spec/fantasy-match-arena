import { createFileRoute } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { CurrencyCard, MoneyHeader } from "@/components/come/MoneyHeader";
import { BoltBadge, GpayIcon, PaytmIcon, PhonepeIcon, QrIcon, UpiIcon } from "@/components/come/Icons";
import { depositAmounts } from "@/lib/come-data";

export const Route = createFileRoute("/_authenticated/deposit")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Deposit INR – Come Sports" },
      { name: "description", content: "Add money to your Come Sports wallet with PayTM, Google Pay, UPI, QR code or PhonePe." },
      { property: "og:title", content: "Deposit INR – Come Sports" },
      { property: "og:description", content: "Add money with PayTM, Google Pay, UPI, QR code or PhonePe." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Deposit,
});

const methods: { id: string; label: string; icon: ReactNode }[] = [
  { id: "paytm", label: "PayTM", icon: <PaytmIcon /> },
  { id: "gpay", label: "Googlepay", icon: <GpayIcon /> },
  { id: "upi", label: "UPI", icon: <UpiIcon /> },
  { id: "qr", label: "QRcode", icon: <QrIcon /> },
  { id: "phonepe", label: "Phonepe", icon: <PhonepeIcon /> },
];

function Deposit() {
  const [amt, setAmt] = useState(100);
  const [method, setMethod] = useState("paytm");
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-night pb-36 font-mont">
      <MoneyHeader title="Deposit INR" />
      <div className="px-[14px]">
        <p className="mb-2.5 mt-3 text-[14px] text-night-sub">Deposit Currency</p>
        <CurrencyCard />

        <p className="mb-2.5 mt-6 text-[14px] text-night-sub">Deposit Amount</p>
        <div className="grid grid-cols-4 gap-2.5">
          {depositAmounts.map((a) => (
            <button
              key={a}
              onClick={() => setAmt(a)}
              className={`relative h-14 rounded-[10px] border text-[17px] font-semibold ${amt === a ? "border-brand-teal bg-night-tile text-night-text" : "border-transparent bg-night-tile text-night-sub"}`}
            >
              {a === 200 && <BoltBadge />}₹{a}
            </button>
          ))}
        </div>

        <p className="mb-2.5 mt-6 text-[14px] text-night-sub">Payment Method</p>
        <div className="grid grid-cols-2 gap-2.5">
          {methods.map((m) => (
            <button
              key={m.id}
              onClick={() => setMethod(m.id)}
              className={`flex h-14 items-center justify-center gap-2 rounded-[10px] border text-[16px] font-semibold text-night-text ${method === m.id ? "border-brand-teal bg-night-tile" : "border-transparent bg-night-tile"}`}
            >
              {m.icon}
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className="fixed bottom-0 left-1/2 w-full max-w-[430px] -translate-x-1/2 bg-night px-4 pb-5 pt-3">
        <button
          onClick={() => navigate({ to: "/pay", search: { amount: amt, method, ref: undefined } })}
          className="btn-yellow h-12 w-full rounded-[10px] text-[17px] font-bold text-night-text text-stroke-dark"
        >
          Proceed to Payment ₹{amt}
        </button>
        <p className="mt-2.5 text-center text-[12px] text-night-sub">
          Get <span className="text-night-text">₹{amt}</span> after you successfully make the payment.
        </p>
      </div>
    </div>
  );
}
