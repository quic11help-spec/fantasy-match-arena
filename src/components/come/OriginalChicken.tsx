import { AutoRunner } from "./AutoRunner";
import { PlayModeTabs, type PlayMode } from "./PlayModeTabs";
import { GameControlBar } from "./GameControlBar";
import { NativeGameInfo } from "./NativeGameInfo";
import { quotedPayout } from "@/lib/native-game-rules";
import { WalletBetAmount } from "./WalletBetAmount";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { TopHeader } from "@/components/come/TopHeader";
import { CategoryBar } from "@/components/come/CategoryBar";
import { Flag } from "@/components/come/Flag";
import { CasinoHistory } from "@/components/come/CasinoHistory";
import { casinoRpc } from "@/lib/casino-wallet";
import { chickenLadder, type ChickenDifficulty } from "@/lib/casino-games";
import { useWalletRound } from "@/hooks/use-wallet-round";
import { playSound, startGameAmbience } from "@/lib/game-sound";
import chickenArt from "@/assets/chicken/chicken.png.asset.json";
import flatArt from "@/assets/chicken/flattened-chicken.png.asset.json";
import holeArt from "@/assets/chicken/manhole-pending.png.asset.json";
import openArt from "@/assets/chicken/manhole-open.png.asset.json";
import grassArt from "@/assets/chicken/grass.png.asset.json";
import car1 from "@/assets/chicken/car-1.png.asset.json";
import car2 from "@/assets/chicken/car-2.png.asset.json";
import car3 from "@/assets/chicken/car-3.png.asset.json";
import car4 from "@/assets/chicken/car-4.png.asset.json";
import trafficArt from "@/assets/chicken/traffic.png.asset.json";
import { ChevronDown } from "lucide-react";
import "./native-game-matching.css";
import "./original-chicken.css";

const CARS = [car1, car2, car3, car4];
const LEVELS: { id: ChickenDifficulty; label: string }[] = [
  { id: "easy", label: "Easy" }, { id: "medium", label: "Medium" }, { id: "hard", label: "High" }, { id: "daredevil", label: "Expert" },
];
type Step = { crash: boolean; lane: number; multiplier?: number; cashed?: boolean; win?: number; balance?: number };

/** Replica of the original Come Originals Chicken road screen; every step is decided server-side on the real wallet. */
export function OriginalChicken() {
  const { balance, msg, setMsg, run, settled } = useWalletRound("chicken");
  const [amount, setAmount] = useState(1);
  const [level, setLevel] = useState<ChickenDifficulty>("easy");
  const [autoRunning, setAutoRunning] = useState(false);
  const [mode, setMode] = useState<PlayMode>("manual");
  const [round, setRound] = useState<string | null>(null);
  const [pos, setPos] = useState(-1); // -1 = sidewalk
  const [crash, setCrash] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const road = useRef<HTMLDivElement>(null);
  const stopAmbience = useRef<(() => void) | null>(null);
  useEffect(() => () => { stopAmbience.current?.(); stopAmbience.current = null; }, []);
  const ladder = chickenLadder(level);
  const current = pos >= 0 ? (ladder[pos] ?? 1) : 1;

  useEffect(() => {
    const el = road.current?.querySelector<HTMLElement>(`[data-lane="${Math.max(0, pos)}"]`);
    el?.scrollIntoView?.({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [pos]);

  const bet = async () => {
    const r = await run<{ round: string }>("casino_chicken_start", amount, { _difficulty: level });
    if (r) { setRound(r.round); setPos(-1); setCrash(null); settled(0, true); }
  };
  const go = async () => {
    if (!round || busy) return;
    playSound("button", "chicken");
    setBusy(true);
    try {
      const r = await casinoRpc<Step>("casino_chicken_step", { _round: round });
      setPos(r.lane);
      if (!r.crash) playSound("tick", "chicken");
      if (r.crash) { setCrash(r.lane); setRound(null); settled(0, false, r); }
      else if (r.cashed) { setRound(null); settled(r.win ?? 0, false, r); }
    } catch (e) { setMsg(e instanceof Error ? e.message : "Kuch galat hua"); }
    finally { setBusy(false); }
  };
  const cash = async () => {
    if (!round || busy || pos < 0) return;
    setBusy(true);
    try { const r = await casinoRpc<{ win: number; balance: number }>("casino_chicken_cash", { _round: round }); setRound(null); settled(r.win, false, r); }
    catch (e) { setMsg(e instanceof Error ? e.message : "Kuch galat hua"); }
    finally { setBusy(false); }
  };
  const runRound = async (stake: number) => {
    if (busy || round) return null;
    setBusy(true);
    try {
      const start = await run<{ round: string; balance: number }>("casino_chicken_start", stake, { _difficulty: level });
      if (!start) return null;
      setAmount(stake); setRound(start.round); setPos(-1); setCrash(null);
      const step = await casinoRpc<Step>("casino_chicken_step", { _round: start.round });
      setPos(step.lane);
      if (step.crash || step.cashed) {
        setRound(null); if (step.crash) setCrash(step.lane); settled(step.win ?? 0, false, step);
        return { win: step.win ?? 0, ...(typeof step.balance === "number" ? { balance: step.balance } : {}) };
      }
      const result = await casinoRpc<{ win: number; balance: number }>("casino_chicken_cash", { _round: start.round });
      setRound(null); settled(result.win, false, result); return result;
    } catch (e) { setMsg(e instanceof Error ? e.message : "Round could not finish"); return null; }
    finally { setBusy(false); }
  };
  const playing = !!round;

  return <div className="om native-matched native-chicken min-h-screen pb-10 font-mont" onPointerDown={() => { stopAmbience.current ??= startGameAmbience("chicken"); }}>
    <TopHeader /><CategoryBar />
    <div className="oc-road" ref={road}>
      <div className="oc-side">
        <img src={trafficArt.url} alt="" className="oc-traffic-art" />
        <span className="oc-traffic-bulb" aria-hidden />
        <img src={grassArt.url} alt="" className="oc-grass" />
        {playing && pos < 0 && <img src={chickenArt.url} alt="Chicken" className="oc-chick" />}
      </div>
      {ladder.map((m, i) => <div key={i} className={`oc-lane${i <= pos && crash !== i ? " done" : ""}`} data-lane={i}>
        {i % 3 === 2 && <img src={CARS[i % CARS.length]?.url} alt="" className="oc-ambient-car" />}
        {crash === i && <img src={CARS[i % 4]?.url} alt="" className="oc-car" />}
        {pos === i && <img src={crash === i ? flatArt.url : chickenArt.url} alt="Chicken" className="oc-chick" />}
        {pos !== i && <img src={i < pos ? openArt.url : holeArt.url} alt="" className="oc-hole" />}
        <span className={`oc-mult${pos === i ? " cur" : ""}`}>x{m.toFixed(2)}</span>
      </div>)}
    </div>
    {msg && <p role="status" className="om-msg">{msg}</p>}
    <fieldset className="om-manual-lock" disabled={autoRunning}>
    <div className="om-panel">
      {playing
        ? <Button className="om-bet" onClick={cash} disabled={busy || pos < 0}>Cash out {pos >= 0 ? `₹${quotedPayout(amount, current).toFixed(2)}` : ""}</Button>
        : mode === "manual" && <Button className="om-bet" onClick={bet}>Bet</Button>}
      <WalletBetAmount amount={amount} balance={balance} onChange={setAmount} disabled={playing} />
      <Button variant="ghost" className="oc-go" disabled={!playing || busy} onClick={go}>Go</Button>
      <label className="om-label">Difficulty</label>
      <div className="oc-select-wrap"><select className="oc-select" aria-label="Difficulty" value={level} disabled={playing} onChange={e => setLevel(e.target.value as ChickenDifficulty)}>
        {LEVELS.map(l => <option key={l.id} value={l.id}>{l.label}</option>)}
      </select><ChevronDown /></div>
      <label className="om-label">Profit on Win({current.toFixed(2)}x)</label>
      <div className="ol-profit"><span>{(amount * current - amount).toFixed(2)}</span><Flag code="IN" size={18} /></div>
      <PlayModeTabs mode={mode} onChange={setMode} locked={autoRunning} />
    </div>
    </fieldset>
    {mode !== "manual" && <AutoRunner mode={mode} baseStake={amount} available={balance} runRound={runRound} onRunningChange={setAutoRunning} disabled={playing || busy} />}
    <GameControlBar />
    <NativeGameInfo game="chicken" />
    <CasinoHistory game="chicken" />
  </div>;
}
