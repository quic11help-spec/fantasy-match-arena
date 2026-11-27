import { useEffect, useRef, useState } from "react";
import { TopHeader } from "@/components/come/TopHeader";
import { CategoryBar } from "@/components/come/CategoryBar";
import { aviatorMultiplierAt } from "@/lib/casino-games";
import { casinoRpc } from "@/lib/casino-wallet";
import { useWalletRound } from "@/hooks/use-wallet-round";
import { playSound } from "@/lib/game-sound";
import { nativeStake, quotedPayout } from "@/lib/native-game-rules";
import { Minus, Plus } from "lucide-react";
import { CasinoHistory } from "@/components/come/CasinoHistory";
import { completedFlightHistory } from "@/lib/aviator-display";
import { Button } from "@/components/ui/button";
import logo from "@/assets/aviator/logo.svg";
import sun from "@/assets/aviator/bg-sun.svg";
import plane from "@/assets/aviator/plane.svg";
import burger from "@/assets/aviator/burger.svg";
import "./native-game-matching.css";

type Phase = "idle" | "wait" | "fly" | "crash";
const histClass = (h: number) => (h >= 10 ? "pink" : h >= 2 ? "purple" : "blue");
type Start = { round: string; fly_in_ms: number };
type Status = { crashed: boolean; crash?: number; win?: number; elapsed_ms?: number };
type Cash = { crashed: boolean; win: number; multiplier?: number; crash: number; balance?: number };

/** Aviator on the real wallet: the crash point is hidden server-side; status/cash-out are decided by server time. */
export function OriginalAviator() {
  const { balance, balanceReady, msg, setMsg, run, settled } = useWalletRound("aviator");
  const [amount, setAmount] = useState(10);
  const [amountDraft, setAmountDraft] = useState("");
  const [amountEditing, setAmountEditing] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const phaseRef = useRef<Phase>("idle");
  const [now, setNow] = useState(Date.now());
  const [history, setHistory] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const round = useRef({ id: "", start: 0, flyAt: 0, crashAt: 0, crash: 1, cashed: 0 });
  const set = (p: Phase) => { phaseRef.current = p; setPhase(p); };
  const finish = (crash: number) => {
    const r = round.current; r.crash = crash; r.crashAt = Date.now(); set("crash");
    setHistory(h => completedFlightHistory(h, "wait", crash));
  };

  useEffect(() => {
    const t = setInterval(() => {
      const n = Date.now(), r = round.current;
      if (phaseRef.current === "wait" && n >= r.flyAt) set("fly");
      if (phaseRef.current === "crash" && n - r.crashAt >= 3000) set("idle");
      setNow(n);
    }, 50);
    return () => clearInterval(t);
  }, []);

  // poll server while flying so the crash is revealed only by the server
  useEffect(() => {
    if (phase !== "fly" && phase !== "wait") return;
    const t = setInterval(async () => {
      const r = round.current; if (!r.id || phaseRef.current !== "fly") return;
      try {
        const s = await casinoRpc<Status>("casino_aviator_status", { _round: r.id });
        if (s.crashed && phaseRef.current === "fly") {
          finish(s.crash ?? 1);
          playSound("crash", "aviator");
          if (!r.cashed) settled(0, true);
        } else if (s.elapsed_ms != null) r.flyAt = Date.now() - s.elapsed_ms;
      } catch { /* retry next tick */ }
    }, 250);
    return () => clearInterval(t);
  }, [phase]);

  const bet = async () => {
    const res = await run<Start>("casino_aviator_start", amount, {});
    if (!res) return;
    const n = Date.now();
    round.current = { id: res.round, start: n, flyAt: n + res.fly_in_ms, crashAt: 0, crash: 1, cashed: 0 };
    set("wait");
  };
  const cash = async () => {
    const r = round.current; if (busy || r.cashed || phaseRef.current !== "fly") return;
    setBusy(true);
    try {
      const c = await casinoRpc<Cash>("casino_aviator_cash", { _round: r.id });
      if (c.crashed) { finish(c.crash); playSound("crash", "aviator"); settled(0, true, c); setMsg("Plane ud gaya!"); }
      else { r.cashed = c.win; settled(c.win, false, c); }
    } catch (e) { setMsg(e instanceof Error ? e.message : "Kuch galat hua"); }
    finally { setBusy(false); }
  };

  const r = round.current;
  const mult = phase === "fly" ? aviatorMultiplierAt(now - r.flyAt) : phase === "crash" ? r.crash : 1;
  const fly = phase === "fly" ? Math.min(Math.max(now - r.flyAt, 0) / 7000, 1) : phase === "crash" ? 1 : 0;
  // parked at the runway during wait, then climbs clear of the centred multiplier text
  const x = 6 + fly * 56, y = 90 - fly * 62; // percent of stage

  return <div className="sa min-h-screen font-mont">
    <TopHeader /><CategoryBar />
    <div className="sa-top"><img src={logo} alt="Aviator" className="sa-logo" /><span className="sa-bal"><b>{balanceReady ? balance.toFixed(2) : "—"}</b> INR</span><img src={burger} alt="" className="sa-burger" /></div>
    <div className="sa-hist" aria-label="Completed rounds">{history.map((h, i) => <span key={i} className={histClass(h)}>{h.toFixed(2)}x</span>)}</div>
    <div className="sa-stage">
      <img src={sun} alt="" className={`sa-sun ${phase === "fly" ? "spin" : ""}`} />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="sa-curve" aria-hidden>
        {fly > 0 && phase !== "crash" && <path d={`M0 100 Q ${x * 0.6} 100 ${x} ${y} L ${x} 100 Z`} fill="rgba(229,5,57,.35)" />}
        {fly > 0 && phase !== "crash" && <path d={`M0 100 Q ${x * 0.6} 100 ${x} ${y}`} stroke="#e50539" strokeWidth="1" fill="none" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 4 }} />}
      </svg>
      <div className={`sa-plane ${phase === "crash" ? "gone" : ""}`} style={{ left: `${x}%`, top: `${y}%`, backgroundImage: `url(${plane})` }} />
      <div className="sa-mult">
        {phase === "idle" ? <b>1.00x</b> : phase === "wait" ? <div className="sa-wait"><p>WAITING FOR NEXT ROUND</p><i style={{ width: `${Math.max(0, Math.min(100, ((r.flyAt - now) / 3000) * 100))}%` }} /></div>
          : <>{phase === "crash" && <p>FLEW AWAY!</p>}<b className={phase === "crash" ? "crash" : ""}>{mult.toFixed(2)}x</b></>}
      </div>
    </div>
    <div className="sa-panel">
      <div className="sa-switch"><Button variant="ghost" className="on">Bet</Button><Button variant="ghost" disabled title="Unavailable">Auto</Button></div>
      <div className="sa-body">
        <div className="sa-left">
          <div className="sa-amt">
            <Button variant="ghost" size="icon" aria-label="Decrease bet" disabled={phase === "wait" || phase === "fly"} onClick={() => setAmount(nativeStake(Math.max(1, amount - 1)))}><Minus className="h-3 w-3" /></Button>
            <input aria-label="Bet amount" inputMode="decimal" disabled={phase === "wait" || phase === "fly"} value={amountEditing ? amountDraft : amount.toFixed(2)} onFocus={() => { setAmountEditing(true); setAmountDraft(amount.toFixed(2)); }} onChange={e => { setAmountDraft(e.target.value); setAmount(nativeStake(Number(e.target.value))); }} onBlur={() => setAmountEditing(false)} />
            <Button variant="ghost" size="icon" aria-label="Increase bet" disabled={phase === "wait" || phase === "fly"} onClick={() => setAmount(nativeStake(amount + 1))}><Plus className="h-3 w-3" /></Button>
          </div>
          <div className="sa-chips">{[100, 200, 500, 1000].map(value => <Button key={value} variant="ghost" disabled={phase === "wait" || phase === "fly"} onClick={() => setAmount(nativeStake(value))}>{value.toLocaleString("en-IN")}</Button>)}</div>
        </div>
        {phase === "fly" && !r.cashed
          ? <Button className="sa-go cash" onClick={cash} disabled={busy} aria-label="Cash out"><span>Cash Out</span><b>{quotedPayout(amount, mult).toFixed(2)} INR</b></Button>
          : <Button className="sa-go bet" onClick={bet} disabled={!balanceReady || phase === "wait" || phase === "fly"} aria-label="Place bet"><span>{phase === "wait" ? "Waiting" : r.cashed && phase !== "idle" ? "Won" : "Bet"}</span><b>{r.cashed && phase !== "idle" ? r.cashed.toFixed(2) : amount.toFixed(2)} INR</b></Button>}
      </div>
    </div>
    {msg && <p role="status" className="sa-msg">{msg}</p>}
    <CasinoHistory game="aviator" />
  </div>;
}

