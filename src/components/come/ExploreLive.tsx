import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { gameFor } from "@/components/come/LiveTiles";
import ic7 from "@/assets/explore/ic-7up.webp.asset.json";
import icFunky from "@/assets/explore/ic-funky.webp.asset.json";
import icFortune from "@/assets/explore/ic-fortune.webp.asset.json";
import icFish from "@/assets/explore/ic-fish.webp.asset.json";
import icDice from "@/assets/explore/ic-dice.webp.asset.json";
import inLogo from "@/assets/logos/IN.webp.asset.json";

// Original Live wins game posters (260x342).
const posters = import.meta.glob<{ url: string }>("@/assets/explore/live-wins/*.asset.json", { eager: true, import: "default" });

const NAMES = ["Pramod s", "SARKAR 11", "Santhana", "Rahul_k", "Vicky 07", "Amit99", "Sonu King", "Deepak R", "Raju bhai", "Arjun K", "Imran 786", "Manoj", "Babu", "Ravi teja", "Sunny"];
// Game each poster shows (identified from the artwork), so a tap opens that game like the original.
const POSTER_GAME: Record<string, string> = {
  efqijjnz: "Pappu", zodiweer: "Fortune Gems 3", v46imxr3: "Money Pot", "9re4xzgl": "Money Coming", v6lk0u7s: "European Roulette",
  z3w4rjeh: "Ganesha Fortune", uvo2mu33: "Fortune Garuda 1000", "865t5cvb": "Limbo", "8221y8bl": "Dragon Tiger", kqaq51du: "Gold Vault Roulette",
  "3es9knt4": "Chicken Road2", r790z6wp: "Ludo", tbt281cx: "Mines",
};
const TILES = Object.entries(posters).map(([k, p]) => ({ url: p.url, game: POSTER_GAME[k.match(/_([a-z0-9]+)\.jpg/)?.[1] ?? ""] ?? "" }));
const GAMES = [
  { n: "7up7down", i: ic7.url }, { n: "Funky Time", i: icFunky.url }, { n: "Fortune Garuda 1000", i: icFortune.url },
  { n: "Mega Fishing", i: icFish.url }, { n: "Dice", i: icDice.url },
];

const rnd = (n: number) => Math.floor(Math.random() * n);
const user = () => (Math.random() < 0.6 ? `User${100000 + rnd(900000)}${Math.random() < 0.5 ? rnd(10) : ""}` : Math.random() < 0.15 ? "Incognito" : NAMES[rnd(NAMES.length)]!);
const amount = () => [32.19, 64, 280, 340, 500, 900, 960, 1000, 1500, 2400, 3500, 4000, 7200, 12000, 25000][rnd(15)]!;
const inr = (v: number) => "₹" + v.toLocaleString("en-IN", { maximumFractionDigits: 2 });

type Win = { id: number; tile: { url: string; game: string }; user: string; amt: number };
let seq = 0;
const newWin = (): Win => ({ id: seq++, tile: TILES[rnd(TILES.length)]!, user: user(), amt: amount() });

export function LiveWins() {
  const navigate = useNavigate();
  const open = (name: string) => {
    const game = gameFor(name);
    if (!game) { toast(`${name || "Ye game"} jald aa raha hai`); return; }
    void navigate(game === "aviator" || game === "limbo" ? { to: "/games/play/$game", params: { game } } : { to: "/casino/play/$game", params: { game } });
  };
  const [wins, setWins] = useState<Win[]>(() => Array.from({ length: 30 }, newWin));
  useEffect(() => {
    const t = setInterval(() => setWins((w) => [newWin(), ...w].slice(0, 30)), 2500);
    return () => clearInterval(t);
  }, []);
  // Sizes are the original's 384px measurements divided by the 0.88 frame zoom.
  return (
    <section className="pt-[20.5px] font-mont">
      <div className="flex h-[17px] items-center justify-between px-[13.6px]">
        <h2 className="text-[17.05px] font-semibold text-night-text"><span className="text-brand-yellow">L</span>ive wins</h2>
        <button type="button" onClick={() => document.getElementById("explore-bets")?.scrollIntoView({ behavior: "smooth", block: "start" })} className="text-[15.9px] font-medium text-brand-teal">All bets</button>
      </div>
      <div className="no-scrollbar mt-[14.8px] flex gap-[11.4px] overflow-x-auto px-[13.6px]">
        {wins.map((w, i) => (
          <button type="button" key={w.id} onClick={() => open(w.tile.game)} className={`relative block aspect-[75/97] w-[93.2px] shrink-0 overflow-hidden rounded-[9.1px] bg-night-surface ${i === 0 ? "animate-in fade-in slide-in-from-left-4 duration-500" : ""}`}>
            <img src={w.tile.url} alt={w.tile.game} width={260} height={342} decoding="async" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 flex h-[36.4px] flex-col items-center justify-center bg-night-deep/85 px-[2px] leading-normal tracking-[-0.19px]">
              <p className="w-[68px] max-w-full truncate text-center text-[12.5px] font-medium text-night-tertiary">{w.user}</p>
              <p className="max-w-full truncate text-center text-[13.64px] font-semibold text-night-text">{inr(w.amt)}</p>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}

type Bet = { id: number; g: (typeof GAMES)[number]; user: string; pay: number };
const newBet = (): Bet => ({ id: seq++, g: GAMES[rnd(GAMES.length)]!, user: user(), pay: [64, 120, 280, 340, 450, 900, 960, 1200][rnd(8)]! });

export function LiveBets() {
  const [tab, setTab] = useState(0);
  const [rows, setRows] = useState<Bet[]>(() => Array.from({ length: 6 }, newBet));
  useEffect(() => {
    const t = setInterval(() => setRows((r) => [newBet(), ...r].slice(0, 6)), 2000);
    return () => clearInterval(t);
  }, []);
  return (
    <section id="explore-bets" className="scroll-mt-[120px] px-[13.6px] pt-[20.5px] font-mont">
      <h2 className="text-[17.05px] font-semibold leading-[21.6px] text-night-text"><span className="text-brand-teal">B</span>ets</h2>
      <div className="mt-[14.8px] rounded-[11.4px] bg-night-surface px-[14.8px] pb-[6px] pt-[21.6px]">
        <div className="grid grid-cols-3 rounded-[9.1px] bg-night/60 p-[2.3px]">
          {["Casino", "Fantasy", "Games"].map((l, i) => (
            <button key={l} onClick={() => setTab(i)} className={`h-[28.4px] rounded-[6.8px] text-[14.77px] font-medium ${tab === i ? "bg-brand-teal text-night-text" : "text-night-tertiary"}`}>{l}</button>
          ))}
        </div>
        <div className="mt-[11.4px] grid grid-cols-[150fr_108fr_76fr] text-[13.64px] font-medium leading-[20.5px] text-night-secondary">
          <span>Game</span><span>Player</span><span className="text-right">Payout</span>
        </div>
        {rows.map((r, i) => (
          <div key={r.id} className={`grid h-[47.7px] grid-cols-[150fr_108fr_76fr] items-center text-[13.64px] leading-[20.5px] ${i === 0 ? "animate-in fade-in slide-in-from-top-2 duration-500" : ""}`}>
            <span className="flex min-w-0 items-center gap-[5.7px]">
              <img src={r.g.i} alt="" width={20} height={23} className="h-[20.5px] w-[18.2px] shrink-0 rounded-[3px] object-cover" />
              <span className="truncate pr-1 font-semibold text-brand-teal">{r.g.n}</span>
            </span>
            <span className="truncate pr-1 font-medium text-night-secondary">{r.user}</span>
            <span className="flex items-center justify-end gap-[5.7px] font-semibold text-night-text">
              {r.pay}<img src={inLogo.url} alt="INR" width={16} height={16} className="h-[15.9px] w-[15.9px] rounded-full" />
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
