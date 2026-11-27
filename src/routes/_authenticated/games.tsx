import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { ExploreNav } from "@/components/come/ExploreNav";
import { TopHeader } from "@/components/come/TopHeader";
import { CategoryBar } from "@/components/come/CategoryBar";
import { Button } from "@/components/ui/button";
import { SiteFooter } from "@/components/come/SiteFooter";
import ludo from "@/assets/games/ludo-source.png.asset.json";
import ludoWin from "@/assets/games/ludo-win-source.png.asset.json";
import ludoTwoDice from "@/assets/games/ludo-two-dice-source.png.asset.json";
import snakes from "@/assets/games/snakes-source.png.asset.json";
import fruitDart from "@/assets/games/fruit-dart-source.png.asset.json";
import rummyPoints from "@/assets/games/rummy-points-source.png.asset.json";
import rummyDeals from "@/assets/games/rummy-deals-source.png.asset.json";
import rummyTournament from "@/assets/games/rummy-tournament-source.png.asset.json";
import rummyBanner from "@/assets/games/games-rummy-banner.png.asset.json";

export const Route = createFileRoute("/_authenticated/games")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Come – Games" },
      { name: "description", content: "Free To Play and Rummy games on Come." },
      { property: "og:title", content: "Come – Games" },
      { property: "og:description", content: "Free To Play and Rummy games on Come." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Games,
});

const sourceSections = [
  { title: "Free To Play(5)", games: [[ludo.url, "Ludo"], [ludoWin.url, "Ludo Win"], [ludoTwoDice.url, "Ludo 2dice"], [snakes.url, "Snakes & Ladders"], [fruitDart.url, "Fruit Dart"]] },
  { title: "Rummy(3)", games: [[rummyPoints.url, "Points"], [rummyDeals.url, "Deals"], [rummyTournament.url, "Tournament"]] },
] as const;

function Games() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  if (path !== "/games") return <Outlet />;
  return (
    <div className="min-h-screen bg-night pb-[90px] font-mont">
      <TopHeader />
      <ExploreNav />
      <CategoryBar />
      {/* Original Games banner (720x240 source file). */}
      <div className="px-[14px] pt-3">
        <img src={rummyBanner.url} alt="Mega Free Rummy Tournament" width={720} height={240} className="block aspect-[3/1] w-full rounded-[12px] object-cover" />
      </div>
      {sourceSections.map(({ title, games }) => (
        <section key={title} className="px-[14px] pt-6">
          <h2 className="pb-4 text-[21px] font-semibold text-night-text"><i className="text-brand-yellow">{title[0]}</i>{title.slice(1)}</h2>
          <div className="grid grid-cols-3 gap-x-2.5 gap-y-4">
            {games.map(([src, name]) => (
              <div key={name} className="min-w-0">
                <Button variant="ghost" disabled aria-label={`${name} unavailable`} className="block h-auto w-full rounded-lg p-0 disabled:opacity-100">
                  <img src={src} alt={name} width={268} height={353} className="aspect-[268/353] w-full rounded-lg object-cover" />
                </Button>
                <p className="mt-1.5 text-[12px] text-night-sub">Unavailable</p>
              </div>
            ))}
          </div>
        </section>
      ))}
      <SiteFooter />
    </div>
  );
}
