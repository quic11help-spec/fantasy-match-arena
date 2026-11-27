import { Link } from "@tanstack/react-router";
import homeOn from "@/assets/nav-bot-home-on.png";
import homeOff from "@/assets/nav-bot-home-off.png";
import predOn from "@/assets/nav-bot-predictions-on.png";
import predOff from "@/assets/nav-bot-predictions-off.png";
import mmOn from "@/assets/nav-bot-mymatches-on.png";
import mmOff from "@/assets/nav-bot-mymatches-off.png";
import rewOn from "@/assets/nav-bot-rewards-on.png";
import rewOff from "@/assets/nav-bot-rewards-off.png";

const items = [
  { to: "/home", label: "Home", on: homeOn, off: homeOff },
  { to: "/predictions", label: "Predictions", on: predOn, off: predOff },
  { to: "/my-matches", label: "My Matches", on: mmOn, off: mmOff },
  { to: "/rewards", label: "Rewards", on: rewOn, off: rewOff },
] as const;

export function BottomNav() {
  return (
    <nav className="come-bottom-nav fixed bottom-0 left-1/2 z-30 grid h-[64px] w-full max-w-[430px] -translate-x-1/2 grid-cols-4 border-t border-paper-line bg-paper font-roboto shadow-[0_-2px_8px_oklch(0_0_0/0.04)]">
      {items.map(({ to, label, on, off }) => (
        <Link
          key={to}
          to={to}
          className="flex flex-col items-center justify-center gap-0.5 text-[13.7px] text-ink-light"
          activeProps={{ className: "text-brand-red" }}
        >
          {({ isActive }) => (
            <>
              <img src={isActive ? on : off} alt="" width={34} height={30.5} className="-mt-[3.5px] h-[30.5px] w-[34px] object-contain" />
              <span className={isActive ? "text-brand-red" : undefined}>{label}</span>
            </>
          )}
        </Link>
      ))}
    </nav>
  );
}
