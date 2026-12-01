import { NativeGameInfo } from "./NativeGameInfo";
import { AutoRunner } from "./AutoRunner";
import { GameControlBar } from "./GameControlBar";
import { WalletBetAmount } from "./WalletBetAmount";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { TopHeader } from "@/components/come/TopHeader";
import { CategoryBar } from "@/components/come/CategoryBar";
import { CasinoHistory } from "@/components/come/CasinoHistory";
import { cardLabel } from "@/lib/casino-games";
import { useWalletRound } from "@/hooks/use-wallet-round";
import { prepareGameAudio } from "@/lib/game-sound";
import { Flag } from "./Flag";
import { GameIntro } from "./GameIntro";
import sevenUpArt from "@/assets/casino/7up.webp.asset.json";
import dtigerArt from "@/assets/casino/dtiger.webp.asset.json";
import callbreakArt from "@/assets/casino/callbreak.webp.asset.json";
import andarArt from "@/assets/casino/andar.webp.asset.json";
import "./native-game-matching.css";
import "./provider-games.css";

/** 7UP 7DOWN: two-dice server round with Down / Seven / Up picks. */
export function OriginalSevenUp({ title = "7UP 7DOWN", art = sevenUpArt }: { title?: string; art?: { url: string } }) {
  const { balance, msg, run, settled, pending } = useWalletRound("updown");
  
  const [autoRunning, setAutoRunning] = useState(false);
  const [pick, setPick] = useState<"down" | "seven" | "up">("down");
  const [amount, setAmount] = useState(10);
  const [dice, setDice] = useState<[number, number] | null>(null);
  const play = async (pick: "down" | "seven" | "up") => {
    setPick(pick);
    prepareGameAudio("updown");
    const r = await run<{ dice: [number, number]; win: number }>("casino_play", amount, { _mode: "updown", _pick: pick });
    if (!r) return;
    setDice(r.dice);
    settled(r.win, false, r);
  };
  return <div className="om native-matched native-sevenup min-h-screen pb-10 font-mont">
    <TopHeader /><CategoryBar />
    <GameIntro game="7up" title={title} />
    <div className="ng-stage">
      <img src={art.url} alt="" className="ng-frame-art" />
      <div className="ng-dicepair">
        {[0, 1].map(i => <span key={i} className={`ng-die ${dice ? "" : "empty"}`}>{dice ? dice[i] : "?"}</span>)}
      </div>
      {dice && <p className="ng-total">Total {dice[0] + dice[1]}</p>}
    </div>
    {msg && <p role="status" className="om-msg">{msg}</p>}
    <fieldset className="om-manual-lock" disabled={autoRunning || pending}><div className="om-panel">
      <div className="om-picks">
        <Button className="om-pick" aria-pressed={pick === "down"} onClick={() => play("down")}>7 Down 2x</Button>
        <Button className="om-pick" aria-pressed={pick === "seven"} onClick={() => play("seven")}>7 · 5x</Button>
        <Button className="om-pick" aria-pressed={pick === "up"} onClick={() => play("up")}>7 Up 2x</Button>
      </div>
      <WalletBetAmount amount={amount} balance={balance} onChange={setAmount} />
      <label className="om-label">Profit on Win</label>
      <div className="ol-profit"><span>—</span><Flag code="IN" size={18} /></div>
    </div></fieldset>
      <AutoRunner baseStake={amount} available={balance} onRunningChange={setAutoRunning} disabled={pending} runRound={async (stake) => {
        const r = await run<{ dice: [number, number]; win: number; balance: number }>("casino_play", stake, { _mode: "updown", _pick: pick });
        if (r) { setDice(r.dice); settled(r.win, false, r); }
        return r ? { win: r.win, balance: r.balance } : null;
      }} />
      <GameControlBar />
    <NativeGameInfo game="updown" />
    <CasinoHistory game="updown" />
  </div>;
}

/** Dragon Tiger / Call Break: server-dealt cards, pick the winning side or the Tie. */
export function OriginalDragonTiger({ title = "Dragon Tiger", art = dtigerArt }: { title?: string; art?: { url: string } }) {
  const { balance, msg, run, settled, pending } = useWalletRound("dragontiger");
  const [autoRunning, setAutoRunning] = useState(false);
  const [pick, setPick] = useState<"dragon" | "tie" | "tiger">("dragon");
  const [amount, setAmount] = useState(10);
  const [cards, setCards] = useState<string[]>([]);
  const [winner, setWinner] = useState<string | null>(null);
  const play = async (pick: "dragon" | "tie" | "tiger") => {
    setPick(pick);
    prepareGameAudio("dragontiger");
    const r = await run<{ cards: number[]; winner: string; win: number }>("casino_play", amount, { _mode: "dragontiger", _pick: pick });
    if (!r) return;
    setCards(r.cards.map(cardLabel));
    setWinner(r.winner);
    settled(r.win, false, r);
  };
  const suit = (c?: string) => (c && /[♥♦]/.test(c) ? " red" : "");
  return <div className="om native-matched native-dtiger min-h-screen pb-10 font-mont">
    <TopHeader /><CategoryBar />
    <GameIntro game="dtiger" title={title} />
    <div className="ng-stage">
      <img src={art.url} alt="" className="ng-frame-art" />
      <div className="ng-cards">
        <div className="ng-seat"><p>Dragon</p>
          <span className={`ng-card${cards[0] ? "" : " empty"}${suit(cards[0])}${winner === "dragon" ? " win" : ""}`}>{cards[0] ?? "?"}</span></div>
        <div className="ng-seat"><p>Tiger</p>
          <span className={`ng-card${cards[1] ? "" : " empty"}${suit(cards[1])}${winner === "tiger" ? " win" : ""}`}>{cards[1] ?? "?"}</span></div>
      </div>
    </div>
    {msg && <p role="status" className="om-msg">{msg}</p>}
    <fieldset className="om-manual-lock" disabled={autoRunning || pending}><div className="om-panel">
      <div className="om-picks">
        <Button className="om-pick" aria-pressed={pick === "dragon"} onClick={() => play("dragon")}>Dragon 2x</Button>
        <Button className="om-pick" aria-pressed={pick === "tie"} onClick={() => play("tie")}>Tie 8x</Button>
        <Button className="om-pick" aria-pressed={pick === "tiger"} onClick={() => play("tiger")}>Tiger 2x</Button>
      </div>
      <WalletBetAmount amount={amount} balance={balance} onChange={setAmount} />
      <label className="om-label">Profit on Win</label>
      <div className="ol-profit"><span>—</span><Flag code="IN" size={18} /></div>
    </div></fieldset>
      <AutoRunner baseStake={amount} available={balance} onRunningChange={setAutoRunning} disabled={pending} runRound={async (stake) => {
        const r = await run<{ cards: number[]; winner: string; win: number; balance: number }>("casino_play", stake, { _mode: "dragontiger", _pick: pick });
        if (r) { setCards(r.cards.map(cardLabel)); setWinner(r.winner); settled(r.win, false, r); }
        return r ? { win: r.win, balance: r.balance } : null;
      }} />
      <GameControlBar />
    <NativeGameInfo game="dragontiger" />
    <CasinoHistory game="dragontiger" />
  </div>;
}

/** Super Andar Bahar / Call Break: server card sequence, pick the side that first matches the joker. */
export function OriginalAndarBahar({ title = "Super Andar Bahar", art = andarArt }: { title?: string; art?: { url: string } }) {
  const { balance, msg, run, settled, pending } = useWalletRound("andarbahar");
  const [autoRunning, setAutoRunning] = useState(false);
  const [pick, setPick] = useState<"andar" | "bahar">("andar");
  const [amount, setAmount] = useState(10);
  const [cards, setCards] = useState<string[]>([]);
  const [winner, setWinner] = useState<string | null>(null);
  const play = async (pick: "andar" | "bahar") => {
    setPick(pick);
    prepareGameAudio("andarbahar");
    const r = await run<{ cards: number[]; winner: string; win: number }>("casino_play", amount, { _mode: "andarbahar", _pick: pick });
    if (!r) return;
    setCards(r.cards.map(cardLabel));
    setWinner(r.winner);
    settled(r.win, false, r);
  };
  const joker = cards[0];
  const body = cards.slice(1);
  return <div className="om native-matched native-andar min-h-screen pb-10 font-mont">
    <TopHeader /><CategoryBar />
    <GameIntro game="andar" title={title} />
    <div className="ng-stage">
      <img src={art.url} alt="" className="ng-frame-art" />
      <p className="ng-joker">Joker: <b>{joker ?? "?"}</b>{winner ? ` · ${winner.toUpperCase()} jeeta` : ""}</p>
      <div className="ng-strip">
        {body.map((c, i) => <span key={i} className={`ng-mini${i % 2 ? " side-bahar" : " side-andar"}${/[♥���]/.test(c) ? " red" : ""}`}>{c}</span>)}
      </div>
    </div>
    {msg && <p role="status" className="om-msg">{msg}</p>}
    <fieldset className="om-manual-lock" disabled={autoRunning || pending}><div className="om-panel">
      <div className="om-picks om-picks-2">
        <Button className="om-pick" aria-pressed={pick === "andar"} onClick={() => play("andar")}>Andar 1.9x</Button>
        <Button className="om-pick" aria-pressed={pick === "bahar"} onClick={() => play("bahar")}>Bahar 1.9x</Button>
      </div>
      <WalletBetAmount amount={amount} balance={balance} onChange={setAmount} />
      <label className="om-label">Profit on Win</label>
      <div className="ol-profit"><span>—</span><Flag code="IN" size={18} /></div>
    </div></fieldset>
      <AutoRunner baseStake={amount} available={balance} onRunningChange={setAutoRunning} disabled={pending} runRound={async (stake) => {
        const r = await run<{ cards: number[]; winner: string; win: number; balance: number }>("casino_play", stake, { _mode: "andarbahar", _pick: pick });
        if (r) { setCards(r.cards.map(cardLabel)); setWinner(r.winner); settled(r.win, false, r); }
        return r ? { win: r.win, balance: r.balance } : null;
      }} />
      <GameControlBar />
    <NativeGameInfo game="andarbahar" />
    <CasinoHistory game="andarbahar" />
  </div>;
}

export { callbreakArt };
