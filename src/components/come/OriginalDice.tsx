import { focusBoxInput } from "./focus-box-input";
import { AutoRunner } from "./AutoRunner";
import { PlayModeTabs, type PlayMode } from "./PlayModeTabs";
import { GameControlBar } from "./GameControlBar";
import { NativeGameInfo } from "./NativeGameInfo";
import bettingIcon from "@/assets/games/betting.png.asset.json";
import { ResultPills, pushRecent, type RecentResult } from "./ResultPills";
import resultArt from "@/assets/dice/result.png.asset.json";
import { quotedPayout, diceTarget } from "@/lib/native-game-rules";
import { WalletBetAmount } from "./WalletBetAmount";
import { useEffect, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { TopHeader } from "@/components/come/TopHeader";
import { CategoryBar } from "@/components/come/CategoryBar";
import { Flag } from "@/components/come/Flag";
import { CasinoHistory } from "@/components/come/CasinoHistory";
import { syncGameWallet } from "@/lib/game-wallet-cache";
import { casinoRpc } from "@/lib/casino-wallet";
import { playSound, prepareGameAudio } from "@/lib/game-sound";
import { originalDiceOdds } from "@/lib/casino-games";
import { useProfile } from "@/hooks/use-profile";
import boxArt from "@/assets/dice/box.png.asset.json";
import sliderArt from "@/assets/dice/slider.png.asset.json";
import switchArt from "@/assets/dice/switch.png.asset.json";
import editArt from "@/assets/dice/edit.png.asset.json";
import scaleArt from "@/assets/dice/scale.png.asset.json";
import "./native-game-matching.css";
import "./original-dice.css";

/** Replica of the original Come Originals Dice screen; real wallet, roll decided server-side. */
export function OriginalDice() {
  const qc = useQueryClient();
  const { data: profile } = useProfile();
  const balance = Number((profile as { balance?: number } | undefined)?.balance ?? 0);
  const [amount, setAmount] = useState(1);
  const [target, setTarget] = useState(50.5);
  const [editing, setEditing] = useState(false);
  const [targetDraft, setTargetDraft] = useState("");
  const targetInput = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(true);
  const [autoRunning, setAutoRunning] = useState(false);
  const [mode, setMode] = useState<PlayMode>("manual");
  const [roll, setRoll] = useState<{ v: number; win: boolean } | null>(null);
  const [msg, setMsg] = useState("");
  const busy = useRef(false);
  const [pending, setPending] = useState(false);
  const [recent, setRecent] = useState<RecentResult[]>([]);
  const [rollSeq, setRollSeq] = useState(0);
  const [markerHidden, setMarkerHidden] = useState(true);
  // Source keeps the result hexagon on the rail for a few seconds, then fades it out.
  useEffect(() => { if (!rollSeq) return; setMarkerHidden(false); const t = setTimeout(() => setMarkerHidden(true), 3000); return () => clearTimeout(t); }, [rollSeq]);
  const { chance, multiplier } = originalDiceOdds(target, over);
  const runRound = async (stake: number) => {
    if (busy.current) return null;
    const amt = Math.round(stake * 100) / 100;
    if (amt < 1) { setMsg("Minimum bet ₹1"); return null; }
    if (amt > balance) { setMsg("Insufficient balance"); return null; }
    busy.current = true; setPending(true); setMsg(""); prepareGameAudio("dice");
    try {
      const r = await casinoRpc<{ roll: number; win: number; multiplier: number; balance: number }>("casino_dice", { _bet: amt, _target: target, _over: over });
      syncGameWallet(qc, r, "dice");
      setRoll({ v: r.roll, win: r.win > 0 }); setRollSeq(n => n + 1); setRecent(list => pushRecent(list, r.roll.toFixed(2), r.win > 0));
      playSound(r.win > 0 ? "win" : "lose", "dice");
      return { win: r.win, balance: r.balance };
    } catch (e) { setMsg(e instanceof Error ? e.message : "Kuch galat hua"); return null; } finally { busy.current = false; setPending(false); }
  };
  const play = () => runRound(amount);
  return <div className="om native-matched native-dice min-h-screen pb-10 font-mont">
    <TopHeader /><CategoryBar />
    <div className="native-dice-stage"><ResultPills items={recent} />
    <div className="od-card">
      <img src={boxArt.url} alt="" className="od-frame-art" />
      <div className="od-stats">
        <div><span>Multiplier</span><b>x {multiplier.toFixed(4)}</b></div>
        <div><span>Payout</span><b>₹{quotedPayout(amount, multiplier).toFixed(amount * multiplier % 1 ? 2 : 0)}</b></div>
        <div><span>Chance</span><b>{chance.toFixed(2)}%</b></div>
      </div>
      <div className="od-target" onClick={focusBoxInput}><span>{over ? ">" : "<"}</span><input ref={targetInput} aria-label="Target" disabled={autoRunning} inputMode="decimal" value={editing ? targetDraft : target.toFixed(2)} onFocus={() => { setEditing(true); setTargetDraft(target.toFixed(2)); }} onBlur={() => setEditing(false)} onChange={e => { setTargetDraft(e.target.value); setTarget(diceTarget(Number(e.target.value))); }} /><Button variant="ghost" className="od-edit" aria-label="Edit target" title="Edit target" onClick={() => { targetInput.current?.focus(); targetInput.current?.select(); }}><img src={editArt.url} alt="" /></Button></div>
      <div className="od-scale">{[0, 25, 50, 75, 100].map(n => <span key={n}>{n}<img src={scaleArt.url} alt="" /></span>)}</div>
      <div className="od-slider" style={{ ["--p" as string]: `${target}%` }} data-over={over}>
        <img src={sliderArt.url} alt="" className="od-slider-art" />
        {roll && <div className="od-result" style={{ left: `${roll.v}%` }} aria-live="polite"><div key={rollSeq} className={`od-result-hex${markerHidden ? " is-hidden" : ""}`}><img src={resultArt.url} alt="" /><b className={roll.win ? "win" : "lose"}>{roll.v.toFixed(2)}</b></div></div>}
        <input type="range" aria-label="Target slider" disabled={autoRunning} min={2} max={98} step={0.01} value={target} onChange={e => { setTarget(+e.target.value); playSound("tick", "dice"); }} />
      </div>
      <Button variant="ghost" className="od-mode" disabled={autoRunning} onClick={() => { setOver(o => !o); setTarget(t => +(100 - t).toFixed(2)); }}><img src={switchArt.url} alt="" className="od-switch-art" /><RefreshCw className="h-5 w-5" />{over ? "Over" : "Under"}</Button>
    </div>
    </div>
    {msg && <p role="status" className="om-msg">{msg}</p>}
    <fieldset className="om-manual-lock" disabled={autoRunning}>
    <div className={`om-panel od-panel${pending ? " is-busy" : ""}`}>
      {mode === "manual" && <Button className="om-bet" onClick={play} disabled={pending} aria-busy={pending}>{pending ? <img src={bettingIcon.url} alt="Betting" width={23} height={23} /> : "Bet"}</Button>}
      <WalletBetAmount amount={amount} balance={balance} onChange={setAmount} />
      <PlayModeTabs mode={mode} onChange={setMode} locked={autoRunning} />
    </div>
    </fieldset>
    {mode !== "manual" && <AutoRunner mode={mode} baseStake={amount} available={balance} runRound={runRound} onRunningChange={setAutoRunning} disabled={pending} />}
    <GameControlBar />
    <NativeGameInfo game="dice" />
    <CasinoHistory game="dice" />
  </div>;
}
