import { AutoRunner } from "./AutoRunner";
import { PlayModeTabs, type PlayMode } from "./PlayModeTabs";
import { GameControlBar } from "./GameControlBar";
import { NativeGameInfo } from "./NativeGameInfo";
import type { RecentResult } from "./ResultPills";
import bettingIcon from "@/assets/games/betting.png.asset.json";
import { WalletBetAmount } from "./WalletBetAmount";
import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TopHeader } from "@/components/come/TopHeader";
import { CategoryBar } from "@/components/come/CategoryBar";
import { Flag } from "@/components/come/Flag";
import { CasinoHistory } from "@/components/come/CasinoHistory";
import { WHEEL_SEGMENTS } from "@/lib/casino-games";
import { useWalletRound } from "@/hooks/use-wallet-round";
import "./native-game-matching.css";
import "./original-wheel.css";

type Risk = keyof typeof WHEEL_SEGMENTS;
/** Source pill/legend label stroke per segment colour (bet-result-scroller data-color). */
const STROKE: Record<string, string> = { "1.2": "#5979b2", "1.5": "#049810", "1.7": "#6c23b0", "2": "#5979b2", "3": "#d58700", "4": "#d9500b", "29.7": "#a51b00" };
const SPIN_MS = 1000;
const COLOR: Record<string, string> = { "0": "var(--wheel-zero)", "1.2": "var(--wheel-low)", "1.5": "var(--wheel-safe)", "1.7": "var(--wheel-special)", "2": "var(--wheel-low)", "3": "var(--wheel-gold)", "4": "var(--wheel-orange)", "29.7": "var(--wheel-high)" };
/** Replica of the original Come Originals Wheel screen; real wallet, segment decided server-side. */
export function OriginalWheel() {
  const { balance, msg, run, settled, pending } = useWalletRound("wheel");
  const [recent, setRecent] = useState<(RecentResult & { m: number })[]>([]);
  const [payout, setPayout] = useState(0);
  const [autoRunning, setAutoRunning] = useState(false);
  const [mode, setMode] = useState<PlayMode>("manual");
  const [amount, setAmount] = useState(1);
  const [risk, setRisk] = useState<Risk>("low");
  const [angle, setAngle] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [hit, setHit] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const seg = WHEEL_SEGMENTS[risk];
  const uniq = [...new Set(seg)].sort((a, b) => a - b);
  const ring = seg.map((m, i) => `${COLOR[String(m)]} ${i * 12}deg ${(i + 1) * 12}deg`).join(",");
  const runRound = async (stake: number) => {
    if (spinning) return null;
    const r = await run<{ index: number; win: number; multiplier: number; balance: number }>("casino_wheel", stake, { _risk: risk });
    if (!r) return null;
    setSpinning(true); setHit(null);
    setAngle(a => a - (a % 360) + 1800 + (360 - (r.index * 12 + 6)));
    await new Promise<void>(resolve => { timer.current = setTimeout(() => {
      setSpinning(false); setHit(r.multiplier); setPayout(r.win);
      setRecent(list => [...list, { id: Date.now(), label: `x${r.multiplier.toFixed(2)}`, win: r.win > 0, m: r.multiplier }].slice(-5));
      settled(r.win, false, r); resolve();
    }, SPIN_MS); });
    return { win: r.win, balance: r.balance };
  };
  const play = () => runRound(amount);
  return <div className="om native-matched native-wheel min-h-screen pb-10 font-mont">
    <TopHeader /><CategoryBar />
    <div className="native-wheel-stage"><div className="om-recent" aria-label="Recent results">{recent.map(x => <span key={x.id} className={x.m > 0 ? "tinted" : ""} style={{ ["--c" as string]: COLOR[String(x.m)], ["--s" as string]: STROKE[String(x.m)] }}>{x.label}</span>)}</div>
    <div className="ow-stage">
      <span className="ow-pin" aria-hidden><svg viewBox="0 0 16 42"><path fill="currentColor" d="M8 0a8 8 0 0 1 8 8c0 7-5 19-8 34C5 27 0 15 0 8a8 8 0 0 1 8-8Z" /><circle cx="8" cy="8" r="4" fill="var(--native-base)" /></svg></span>
      <div className="ow-ring" style={{ transform: `rotate(${angle}deg)`, background: `conic-gradient(${ring})` }} />
      <div className="ow-hole" />
      {hit !== null && !spinning && <div className={`ow-result${payout > 0 ? " win" : ""}`} role="status"><b>x{hit.toFixed(2)}</b><p><Flag code="IN" size={26} /><span>{Number(payout.toFixed(2))}</span></p></div>}
    </div>
    <div className="ow-legend">{uniq.map(m => <div key={m} className={hit === m && !spinning ? "on" : ""} style={{ ["--c" as string]: COLOR[String(m)], ["--s" as string]: STROKE[String(m)] ?? "transparent" }}>x{m.toFixed(2)}</div>)}</div>
    </div>
    {msg && <p role="status" className="om-msg">{msg}</p>}
    <fieldset className="om-manual-lock" disabled={autoRunning}>
    <div className={`om-panel${pending || spinning ? " is-busy" : ""}`}>
      {mode === "manual" && <Button className="om-bet" onClick={play} disabled={spinning || pending} aria-busy={spinning || pending}>{spinning || pending ? <img src={bettingIcon.url} alt="Betting" width={23} height={23} /> : "Bet"}</Button>}
      <WalletBetAmount amount={amount} balance={balance} onChange={setAmount} disabled={spinning} />
      <label className="om-label" htmlFor="ow-risk">Difficulty</label>
      <div className="om-select"><select id="ow-risk" disabled={spinning} value={risk} onChange={e => { setRisk(e.target.value as Risk); setHit(null); }}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select><ChevronDown className="h-5 w-5" /></div>
      <label className="om-label">Segments</label><div className="om-select ow-segments">30</div>
      <PlayModeTabs mode={mode} onChange={setMode} locked={autoRunning} />
    </div>
    </fieldset>
    {mode !== "manual" && <AutoRunner mode={mode} baseStake={amount} available={balance} runRound={runRound} onRunningChange={setAutoRunning} disabled={pending || spinning} />}
    <GameControlBar />
    <NativeGameInfo game="wheel" />
    <CasinoHistory game="wheel" />
  </div>;
}
