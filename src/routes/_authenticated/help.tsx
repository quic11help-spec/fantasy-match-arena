import { createFileRoute } from "@tanstack/react-router";
import { TopHeader } from "@/components/come/TopHeader";
import { SubHeader, Accordion } from "@/components/come/SubHeader";

export const Route = createFileRoute("/_authenticated/help")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Help and Support – Come Sports" },
      { name: "description", content: "Answers to the most asked questions about Come Fantasy." },
      { property: "og:title", content: "Help and Support – Come Sports" },
      { property: "og:description", content: "Most asked questions about Come Fantasy." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Help,
});

const FAQ = [
  ["What is Fantasy?", "Fantasy is a skill-based game where you create a virtual team of real players for an upcoming match. Your team earns points based on how those players perform in the real match. The better your sports knowledge and player selection, the higher your score."],
  ["How to play Fantasy?", "Select an upcoming match, create your team of 11 players within 100 credits, choose a Captain (2x points) and Vice-Captain (1.5x points), then join a contest. Follow the live match to watch your points grow."],
  ["How do I win the prize?", "When the match ends, all teams in a contest are ranked by total fantasy points. Prizes are given to the winning ranks as shown in the contest's prize breakup."],
  ["How soon will I receive my winnings?", "Winnings are added to your Winning balance after the match is completed and results are verified. You can then request a withdrawal from your Winning balance."],
  ["Is the game fair?", "Yes. Fantasy is a game of skill. Points are calculated only from official match data, and every user in a contest plays under the same rules and the same 100-credit budget."],
] as const;

function Help() {
  return (
    <div className="min-h-screen bg-paper-seg font-roboto">
      <TopHeader />
      <SubHeader title="Help and Support" />
      <section className="bg-paper px-4 pt-5">
        <h2 className="text-[20px] font-bold text-ink">Most Asked Questions</h2>
        {FAQ.map(([q, a]) => <Accordion key={q} title={q}>{a}</Accordion>)}
      </section>
    </div>
  );
}
