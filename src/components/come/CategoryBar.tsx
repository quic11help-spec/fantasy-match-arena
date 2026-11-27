import exploreOn from "@/assets/category-tabs/explore-on.png.asset.json";
import exploreOff from "@/assets/category-tabs/explore-off.png.asset.json";
import fantasyOn from "@/assets/category-tabs/fantasy-on.png.asset.json";
import fantasyOff from "@/assets/category-tabs/fantasy-off.png.asset.json";
import casinoOn from "@/assets/category-tabs/casino-on.png.asset.json";
import casinoOff from "@/assets/category-tabs/casino-off.png.asset.json";
import gamesOn from "@/assets/category-tabs/games-on.png.asset.json";
import gamesOff from "@/assets/category-tabs/games-off.png.asset.json";
import sportsOn from "@/assets/category-tabs/sports-on.png.asset.json";
import sportsOff from "@/assets/category-tabs/sports-off.png.asset.json";
import { Link, useRouter, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { isCategoryActive } from "@/lib/category-navigation";

const items = [
  // Original 86x86 tab artwork (on = coloured, off = grey).
  { label: "Explore", img: exploreOff.url, on: exploreOn.url, to: "/explore" as const },
  { label: "Fantasy", img: fantasyOff.url, on: fantasyOn.url, to: "/home" as const },
  { label: "Casino", img: casinoOff.url, on: casinoOn.url, to: "/casino" as const },
  { label: "Games", img: gamesOff.url, on: gamesOn.url, to: "/games" as const },
  { label: "Sports", img: sportsOff.url, on: sportsOn.url, to: "/sports" as const },
];

export function CategoryBar() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const router = useRouter();
  useEffect(() => {
    // Warm every tab so a tap switches screens instantly.
    for (const to of ["/explore", "/home", "/casino", "/games", "/sports"] as const) router.preloadRoute({ to }).catch(() => {});
  }, [router]);
  return (
    <nav className="come-category-bar no-scrollbar sticky top-[63.3px] z-30 flex overflow-x-auto bg-grad-category py-0 font-mont">
      {items.map((it) => {
        const { label } = it;
        const to = "to" in it ? it.to : undefined;
        const active = !!to && isCategoryActive(path, to);
        const inner = (
          <>
            <span className="category-tab-icon">
              <img src={active ? it.on : it.img} alt="" width={86} height={86} />
            </span>
            <span className={`category-tab-label font-medium ${active ? "text-night-text" : "text-night-tertiary"}`}>{label}</span>
          </>
        );
        return to ? (
          <Link key={label} to={to} preload="intent" className="category-tab w-1/5 shrink-0 cursor-pointer transition-transform duration-150 active:scale-90">{inner}</Link>
        ) : (
          <Button variant="ghost" key={label} onClick={() => toast("Coming soon")} className="category-tab w-1/5 shrink-0 rounded-none p-0 transition-transform duration-150 active:scale-90">{inner}</Button>
        );
      })}
    </nav>
  );
}
