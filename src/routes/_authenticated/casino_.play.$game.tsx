import { createFileRoute, Link } from "@tanstack/react-router";
import { CasinoPlayer } from "@/components/come/CasinoPlayer";
import { casinoGame } from "@/lib/casino-games";
import { OriginalMines } from "@/components/come/OriginalMines";
import { OriginalDice } from "@/components/come/OriginalDice";
import { OriginalLimbo } from "@/components/come/OriginalLimbo";
import { OriginalWheel } from "@/components/come/OriginalWheel";
import { OriginalChicken } from "@/components/come/OriginalChicken";
import { OriginalGems } from "@/components/come/OriginalGems";
import { OriginalSevenUp, OriginalDragonTiger, OriginalAndarBahar } from "@/components/come/ProviderGames";
import gemsArt from "@/assets/casino/gems.webp.asset.json";
import gems2Art from "@/assets/casino/gems2.webp.asset.json";
import gems3Art from "@/assets/casino/gems3.webp.asset.json";
import gems500Art from "@/assets/casino/gems500.webp.asset.json";
import garuda1000Art from "@/assets/casino/garuda1000.webp.asset.json";
import garuda500Art from "@/assets/casino/garuda500.webp.asset.json";
import moneyArt from "@/assets/casino/money.webp.asset.json";
import pappuArt from "@/assets/casino/pappu.webp.asset.json";
import jackpotfishArt from "@/assets/casino/jackpotfish.webp.asset.json";
import caishenArt from "@/assets/casino/caishen.webp.asset.json";
import dragonfishArt from "@/assets/casino/dragonfish.webp.asset.json";
const slotsArt: Record<string, { url: string }> = { gems: gemsArt, gems2: gems2Art, gems3: gems3Art, gems500: gems500Art, garuda1000: garuda1000Art, garuda500: garuda500Art, money: moneyArt, pappu: pappuArt, jackpotfish: jackpotfishArt, caishen: caishenArt, dragonfish: dragonfishArt };
export const Route = createFileRoute("/_authenticated/casino_/play/$game")({
  staticData: { sitemap: false },
  head: ({ params }) => {
    const name = casinoGame(params.game)?.title ?? "Game unavailable";
    return { meta: [
      { title: `${name} – Come Casino` },
      { name: "description", content: `Play ${name} with your Come wallet.` },
      { property: "og:title", content: `${name} – Come Casino` },
      { property: "og:description", content: "Real wallet casino games on Come." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ] };
  },
  component: Page,
});
function Page() {
  const { game } = Route.useParams();
  const m = casinoGame(game);
  if (!m) return <p className="p-6">Game unavailable. <Link to="/casino">Back</Link></p>;
  if (game === "mines") return <OriginalMines />;
  if (game === "dice") return <OriginalDice />;
  if (game === "limbo") return <OriginalLimbo />;
  if (game === "wheel") return <OriginalWheel />;
  if (game === "chicken") return <OriginalChicken />;
  if (m.mode === "slots") return <OriginalGems key={game} title={m.title} art={slotsArt[game] ?? gemsArt} />;
  if (game === "7up") return <OriginalSevenUp />;
  if (game === "dtiger") return <OriginalDragonTiger />;
  if (game === "andar") return <OriginalAndarBahar />;
  return <CasinoPlayer key={game} mode={m.mode} title={m.title} />;
}
