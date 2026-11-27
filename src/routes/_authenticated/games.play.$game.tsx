import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { OriginalLimbo } from "@/components/come/OriginalLimbo";
import { OriginalAviator } from "@/components/come/OriginalAviator";
export const Route = createFileRoute("/_authenticated/games/play/$game")({
  staticData: { sitemap: false },
  head: ({ params }) => {
    const name = params.game === "aviator" ? "Aviator" : params.game === "limbo" ? "Limbo" : "Game unavailable";
    return {
      meta: [
        { title: `${name} – Come Games` },
        { name: "description", content: `${name} on Come. Browse available wallet games.` },
        { property: "og:title", content: `${name} – Come Games` },
        { property: "og:description", content: "Come games and wallet bet history." },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: GamePage,
});
function GamePage() {
  const { game } = Route.useParams();
  if (game === "aviator") return <OriginalAviator />;
  if (game === "limbo") return <OriginalLimbo />;
  return <div className="p-6 text-night-text"><p>Game unavailable</p><Button asChild variant="link"><Link to="/games">Wallet Games</Link></Button></div>;
}
