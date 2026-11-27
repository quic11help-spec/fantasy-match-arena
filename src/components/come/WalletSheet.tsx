import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";
import { GpayIcon, PaytmIcon, PhonepeIcon, QrIcon, UpiIcon, UsdtIcon } from "./Icons";

export function WalletSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <div
      className={`fixed inset-0 z-50 ${open ? "pointer-events-auto" : "pointer-events-none"}`}
      aria-hidden={!open}
    >
      <button
        aria-label="Close wallet"
        onClick={onClose}
        className={`absolute inset-0 bg-night-deep/70 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
      />
      <div
        role="dialog"
        aria-label="Wallet"
        className={`absolute bottom-0 left-1/2 w-full -translate-x-1/2 rounded-t-[14px] bg-sheet px-[14px] pb-8 pt-7 font-mont transition-transform duration-300 ease-out ${open ? "translate-y-0" : "translate-y-full"}`}
      >
        <div className="relative mb-6 flex items-center justify-center">
          <h2 className="text-[18px] font-semibold text-night-text">Wallet</h2>
          <button onClick={onClose} aria-label="Close" className="absolute right-1 text-night-text">
            <X className="h-6 w-6" strokeWidth={2.2} />
          </button>
        </div>

        <Link
          to="/deposit"
          onClick={onClose}
          className="rounded-xl border border-night-line bg-grad-dep-inr flex h-[76px] flex-col items-center justify-center px-2 text-center"
        >
          <div className="text-[15.5px] font-semibold text-night-text">Deposit INR</div>
          <div className="mt-2 flex items-center justify-center gap-2.5 whitespace-nowrap text-[12px] text-night-sub [&_svg]:h-[17px] [&_svg]:w-[17px]">
            <span className="flex items-center gap-1"><PaytmIcon />PayTM</span>
            <span className="flex items-center gap-1"><QrIcon />QRcode</span>
            <span className="flex items-center gap-1"><GpayIcon />Googlepay</span>
            <span className="flex items-center gap-1"><UpiIcon />upi</span>
            <span className="flex items-center gap-1"><PhonepeIcon />phonepe</span>
          </div>
        </Link>

        <Link
          to="/deposit-crypto"
          onClick={onClose}
          className="mt-3 rounded-xl border border-night-line bg-grad-dep-crypto flex h-[76px] flex-col items-center justify-center px-2 text-center"
        >
          <div className="text-[15.5px] font-semibold text-night-text">Deposit Crypto</div>
          <div className="mt-2 flex justify-center [&_svg]:h-[18px] [&_svg]:w-[18px]"><UsdtIcon /></div>
        </Link>

        <div className="my-3 h-px bg-night-line" />

        <Link
          to="/withdraw"
          onClick={onClose}
          className="rounded-xl border border-night-line bg-grad-withdraw flex h-[76px] flex-col items-center justify-center px-2 text-center"
        >
          <div className="text-[15.5px] font-semibold text-night-text">Withdraw</div>
          <div className="mt-2 text-[13px] text-night-sub">Quick, secure withdrawals</div>
        </Link>
      </div>
    </div>
  );
}
