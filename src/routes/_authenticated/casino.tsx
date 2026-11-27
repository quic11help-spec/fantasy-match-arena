import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  Gamepad2,
  User,
  LayoutGrid,
  PlayCircle,
  Search,
  Dice5,
  Fish,
  Layers,
  Sparkles,
} from "lucide-react";
import { ExploreNav } from "@/components/come/ExploreNav";
import { TopHeader } from "@/components/come/TopHeader";
import { CategoryBar } from "@/components/come/CategoryBar";
import { SiteFooter } from "@/components/come/SiteFooter";
import { useLiveCount } from "@/components/come/LiveTiles";
import { Button } from "@/components/ui/button";

const files = import.meta.glob<{ url: string }>("@/assets/casino/*.asset.json", {
  eager: true,
  import: "default",
});
const img = (n: string) =>
  Object.entries(files).find(([k]) => k.endsWith(`/${n}.webp.asset.json`))?.[1].url ?? "";

export const Route = createFileRoute("/_authenticated/casino")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Come – Casino" },
      {
        name: "description",
        content: "Originals, slots, mini games, live casino, fishing and table games on Come.",
      },
      { property: "og:title", content: "Come – Casino" },
      { property: "og:description", content: "Originals, slots, live casino and table games." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Casino,
});

type G = [string, string, number];
const sections: { title: string; games: G[] }[] = [
  {
    title: "Hot Picks",
    games: [
      ["aviator", "Aviator", 1776],
      ["garuda1000", "Fortune Garuda 1000", 2011],
      ["chicken2", "Chicken Road2", 971],
      ["gems500", "Fortune Gems 500", 590],
      ["7up", "7UP 7DOWN", 790],
      ["pappu", "Pappu", 373],
    ],
  },
  {
    title: "Originals – 99%RTP",
    games: [
      ["mines", "Mines", 793],
      ["chicken", "Chicken", 513],
      ["aviator-o", "Aviator", 572],
      ["dice", "Dice", 325],
      ["limbo", "Limbo", 361],
      ["wheel", "Wheel", 389],
    ],
  },
  {
    title: "Slots",
    games: [
      ["garuda500", "Fortune Garuda 500", 563],
      ["gems2", "Fortune Gems 2", 467],
      ["money", "Money Coming", 902],
      ["gems3", "Fortune Gems 3", 704],
      ["gems", "Fortune Gems", 209],
      ["garuda1000b", "Fortune Garuda 1000", 2011],
    ],
  },
  {
    title: "Mini Game",
    games: [
      ["gorush", "Go Rush", 294],
      ["twist", "Twist", 153],
      ["aviatorpro", "Aviator Pro", 211],
    ],
  },
  {
    title: "Live Casino",
    games: [
      ["icefish", "Ice Fishing", 517],
      ["crazy", "Crazy Time", 174],
      ["andar", "Super Andar Bahar", 30],
    ],
  },
  {
    title: "Fishing",
    games: [
      ["jackpotfish", "Jackpot Fishing", 98],
      ["caishen", "Cai Shen Fishing", 36],
      ["dragonfish", "Dragon Fishing 2", 16],
    ],
  },
  {
    title: "Table Games",
    games: [
      ["callbreak", "Call Break", 361],
      ["dtiger", "Dragon Tiger", 124],
      ["7down", "7UP 7DOWN", 810],
    ],
  },
];
const recent: G[] = [
  ["r-limbo", "Limbo", 361],
  ["r-aviator", "Aviator", 1776],
  ["r-dice", "Dice", 325],
  ["r-gems2", "Fortune Gems 2", 467],
];

function Title({ t }: { t: string }) {
  return (
    <h2 className="px-[12px] pb-3 pt-6 text-[17px] font-semibold text-night-text">
      <i className="not-italic text-brand-yellow">{t[0]}</i>
      {t.slice(1)}
    </h2>
  );
}
const ALIAS: Record<string, string> = { "aviator-o": "aviator", aviatorpro: "aviator", garuda1000b: "garuda1000", "7down": "7up" };
function Tile({ g }: { g: G }) {
  const n = useLiveCount(g[2]);
  const navigate = useNavigate();
  const id = ALIAS[g[0].replace(/^r-/, "")] ?? g[0].replace(/^r-/, "");
  const go = () => id === "aviator" ? navigate({ to: "/games/play/$game", params: { game: id } }) : navigate({ to: "/casino/play/$game", params: { game: id } });
  return (
    <Button
      variant="ghost"
      aria-label={g[1]}
      onClick={go}
      className="h-auto min-w-0 flex-col items-stretch whitespace-normal rounded-none p-0 text-left hover:bg-transparent"
    >
      <img
        src={img(g[0])}
        alt={g[1]}
        decoding="async"
        className="block aspect-[268/353] w-full rounded-[10px] object-cover"
      />
      <p className="mt-1.5 flex items-center gap-1.5 text-[12px] text-night-sub">
        <span className="h-2 w-2 rounded-full bg-brand-green" />
        <b className="font-semibold tabular-nums text-night-text">
          {n.toLocaleString("en-IN")}
        </b>{" "}
        playing
      </p>
    </Button>
  );
}
function Casino() {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("Lobby");
  const match = (g: G) => g[1].toLowerCase().includes(q.trim().toLowerCase());
  const tabs = [
    ["Lobby", Gamepad2],
    ["Providers", User],
    ["Slots", LayoutGrid],
    ["Live Casino", PlayCircle],
    ["Originals – 99%RTP", Dice5],
    ["Mini Game", Sparkles],
    ["Fishing", Fish],
    ["Table Games", Layers],
  ] as const;
  return (
    <div className="min-h-screen bg-night pb-[90px] font-mont">
      <TopHeader />
      <ExploreNav />
      <CategoryBar />
      <div
        role="tablist"
        aria-label="Casino categories"
        className="no-scrollbar flex gap-2.5 overflow-x-auto px-[12px] pt-4"
      >
        {tabs.map(([t, I]) => (
          <Button
            key={t}
            role="tab"
            aria-selected={category === t}
            variant="ghost"
            onClick={() => {
              setCategory(t);
              setQ("");
            }}
            className={`flex h-auto shrink-0 items-center gap-1.5 rounded-[8px] px-4 py-2.5 text-[14px] ${category === t ? "bg-brand-teal text-night-text" : "bg-home-card text-night-sub"}`}
          >
            <I className="h-5 w-5" />
            {t}
          </Button>
        ))}
      </div>
      <label className="mx-[12px] mt-4 flex items-center gap-2 rounded-[10px] border border-home-card-line px-3 py-2.5">
        <Search className="h-5 w-5 text-night-sub" />
        <input
          aria-label="Search games"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search games"
          className="w-full bg-transparent text-[14px] text-night-text outline-none placeholder:text-night-sub"
        />
      </label>

      {category === "Lobby" && q && recent.some(match) && (
        <>
          <Title t="Search Results" />
          <div className="grid grid-cols-4 gap-2 px-[12px]">
            {recent.filter(match).map((g) => (
              <Tile key={g[0]} g={g} />
            ))}
          </div>
        </>
      )}
      {sections
        .filter((s) => category === "Lobby" || category === s.title)
        .map((s) => {
          const list = s.games.filter(match);
          return list.length ? (
            <section key={s.title}>
              <Title t={s.title} />
              <div className="grid grid-cols-3 gap-2.5 px-[12px]">
                {list.map((g) => (
                  <Tile key={g[0]} g={g} />
                ))}
              </div>
            </section>
          ) : null;
        })}
      {category === "Providers" && (
        <>
          <Title t="Providers" />
          <div className="grid grid-cols-3 gap-2.5 px-[12px]">
            {["p-orig", "p-jili", "p-pg"].map((p) => (
              <Button
                variant="ghost"
                className="h-auto p-0"
                key={p}
                onClick={() => setCategory(p === "p-orig" ? "Originals – 99%RTP" : "Slots")}
                aria-label={p === "p-orig" ? "Originals" : p === "p-jili" ? "JILI" : "PG Soft"}
              >
                <img src={img(p)} alt="" className="block w-full rounded-[8px]" />
              </Button>
            ))}
          </div>
        </>
      )}
      <SiteFooter />
    </div>
  );
}
