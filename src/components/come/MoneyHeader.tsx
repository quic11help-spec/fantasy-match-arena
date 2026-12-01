import { Link } from "@tanstack/react-router";
import { ChevronDown, ChevronLeft } from "lucide-react";
import { HistoryGlyph, SupportGlyph } from "./Icons";
import { Flag } from "./Flag";
import { useProfile, money } from "@/hooks/use-profile";
import { ProfileNotice } from "./ProfileNotice";

export function MoneyHeader({ title }: { title: string }) {
  return (
    <div className="relative flex h-[74px] items-center justify-center px-4 font-mont">
      <Link to="/home" aria-label="Back" className="absolute left-[17.4px] text-night-sub">
        <ChevronLeft className="h-7 w-7" />
      </Link>
      <h1 className="text-[18.2px] font-semibold text-night-text">{title}</h1>
      <div className="absolute right-[20.2px] flex items-center gap-[23.6px] text-night-sub">
        <Link to="/support" aria-label="Customer support">
          <SupportGlyph className="h-6 w-6" />
        </Link>
        <Link to="/transactions" aria-label="Transactions">
          <HistoryGlyph className="h-6 w-6" />
        </Link>
      </div>
    </div>
  );
}

export function CurrencyCard({ dropdown = false }: { dropdown?: boolean }) {
  const { data: me, isError, refetch } = useProfile();
  return (
    <div className="overflow-hidden rounded-xl border border-brand-green/35 bg-grad-currency font-mont">
      <div className="flex items-center gap-3 border-b border-brand-green/25 px-4 py-[10.8px]">
        <Flag code="IN" size={30} />
        <span className="text-[16px] font-semibold text-night-text">INR</span>
        {dropdown && <ChevronDown className="ml-auto h-5 w-5 text-night-sub" />}
      </div>
      <div className="grid grid-cols-2 py-5 text-center">
        <div className="border-r border-brand-green/30">
          <div className="balance-amount !text-[18px] !leading-6 text-night-text">
            {me ? `₹${money(me.balance)}` : "—"}
          </div>
          <div className="mt-1 text-[12px] text-night-sub">Balance</div>
        </div>
        <div>
          <div className="balance-amount !text-[18px] !leading-6 text-night-text">
            {me ? `₹${money(me.withdrawable)}` : "—"}
          </div>
          <div className="mt-1 text-[12px] text-night-sub">Withdrawable</div>
        </div>
      </div>
      {isError && !me && (
        <ProfileNotice
          retry={() => {
            void refetch();
          }}
        />
      )}
    </div>
  );
}
