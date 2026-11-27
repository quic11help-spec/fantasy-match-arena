import { Link } from "@tanstack/react-router";
import vipOn from "@/assets/explore-nav/vip-on.png.asset.json";
import vipOff from "@/assets/explore-nav/vip-off.png.asset.json";
import earnOn from "@/assets/explore-nav/earn-on.png.asset.json";
import earnOff from "@/assets/explore-nav/earn-off.png.asset.json";
import raceOn from "@/assets/explore-nav/race-on.png.asset.json";
import raceOff from "@/assets/explore-nav/race-off.png.asset.json";
import promosOn from "@/assets/explore-nav/promos-on.png.asset.json";
import promosOff from "@/assets/explore-nav/promos-off.png.asset.json";
import active from "@/assets/explore-nav/active.png.asset.json";

const items = [
  { to: "/vip", label: "VIP", on: vipOn.url, off: vipOff.url },
  { to: "/refer", label: "Earn", on: earnOn.url, off: earnOff.url },
  { to: "/race", label: "₹30L Race", on: raceOn.url, off: raceOff.url },
  { to: "/promos", label: "Promos", on: promosOn.url, off: promosOff.url },
] as const;

/** Dark bottom bar shown on Explore/Casino/Games/Sports, as in the reference app. */
export function ExploreNav() {
  return (
    <nav aria-label="Explore destinations" className="come-explore-nav fixed bottom-0 left-1/2 z-30 grid w-full max-w-[430px] -translate-x-1/2 grid-cols-4 rounded-t-2xl border-t border-night-line bg-night-tile font-mont">
      {items.map(({ to, label, on, off }) => (
        <Link key={to} to={to} className="relative min-w-0 text-night-tertiary" activeProps={{ className: "text-night-text" }}>
          {({ isActive }) => <>
            {isActive && <img src={active.url} alt="" className="explore-nav-active" />}
            <img src={isActive ? on : off} alt="" className="explore-nav-icon" />
            <span className="explore-nav-label">{label}</span>
          </>}
        </Link>
      ))}
    </nav>
  );
}
