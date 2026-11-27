import { createFileRoute, Link } from "@tanstack/react-router";
import { CasinoPlayer } from "@/components/come/CasinoPlayer";
import { casinoGame } from "@/lib/casino-games";
import { OriginalMines } from "@/components/come/OriginalMines";
import { OriginalDice } from "@/components/come/OriginalDice";
import { OriginalLimbo } from "@/components/come/OriginalLimbo";
import { OriginalWheel } from "@/components/come/OriginalWheel";
import { OriginalChicken } from "@/components/come/OriginalChicken";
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
  return <CasinoPlayer key={game} mode={m.mode} title={m.title} />;
}
