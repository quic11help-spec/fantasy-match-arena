import { focusBoxInput } from "./focus-box-input";
import { AutoRunner } from "./AutoRunner";
import { PlayModeTabs, type PlayMode } from "./PlayModeTabs";
import { GameControlBar } from "./GameControlBar";
import { NativeGameInfo } from "./NativeGameInfo";
import bettingIcon from "@/assets/games/betting.png.asset.json";
import { ResultPills, pushRecent, type RecentResult } from "./ResultPills";
import { quotedPayout, limboTarget } from "@/lib/native-game-rules";
import { WalletBetAmount } from "./WalletBetAmount";
import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TopHeader } from "@/components/come/TopHeader";
import { CategoryBar } from "@/components/come/CategoryBar";
import { Flag } from "@/components/come/Flag";
import { CasinoHistory } from "@/components/come/CasinoHistory";
import { limboChance } from "@/lib/casino-games";
import { useWalletRound } from "@/hooks/use-wallet-round";
import stageArt from "@/assets/limbo/stage.png.asset.json";
import "./native-game-matching.css";
import "./original-limbo.css";

/** Replica of the original Come Originals Limbo screen; real wallet, result decided server-side. */
export function OriginalLimbo() {
  const { balance, msg, run, settled, pending } = useWalletRound("limbo");
  const [recent, setRecent] = useState<RecentResult[]>([]);
  const [amount, setAmount] = useState(1);
  const [target, setTarget] = useState(2);
  const [editing, setEditing] = useState(false);
  const [targetDraft, setTargetDraft] = useState("");
  const [chanceEditing, setChanceEditing] = useState(false);
  const [chanceDraft, setChanceDraft] = useState("");
  const [autoRunning, setAutoRunning] = useState(false);
  const [mode, setMode] = useState<PlayMode>("manual");
  const [shown, setShown] = useState<{ v: number; win: boolean } | null>(null);
  const step = (d: number) => setTarget(t => limboTarget(t + d));
  const runRound = async (stake: number) => {
    const r = await run<{ result: number; win: number; balance: number }>("casino_limbo", stake, { _target: target });
    if (r) {
      const row = { v: r.result, win: r.win > 0 };
      setShown(row); setRecent(list => pushRecent(list, `${row.v.toFixed(2)}x`, row.win)); settled(r.win, false, r);
      return { win: r.win, balance: r.balance };
    }
    return null;
  };
  const play = () => runRound(amount);
  return <div className="om native-matched native-limbo min-h-screen pb-10 font-mont">
    <TopHeader /><CategoryBar />
    <div className="ol-stage"><ResultPills items={recent} /><img src={stageArt.url} alt="" className="ol-stage-art" /><b className={!pending && shown ? (shown.win ? "win" : "lose") : ""}>{(pending ? 1 : shown?.v ?? 1).toFixed(2)}x</b></div>
    {msg && <p role="status" className="om-msg">{msg}</p>}
    <fieldset className="om-manual-lock" disabled={autoRunning}>
    <div className={`om-panel${pending ? " is-busy" : ""}`}>
      {mode === "manual" && <Button className="om-bet" onClick={play} disabled={pending} aria-busy={pending}>{pending ? <img src={bettingIcon.url} alt="Betting" width={23} height={23} /> : "Bet"}</Button>}
      <WalletBetAmount amount={amount} balance={balance} onChange={setAmount} />
      <div className="ol-field" onClick={focusBoxInput}><div><span>Target Multiplier</span><p><input aria-label="Target Multiplier" inputMode="decimal" value={editing ? targetDraft : target.toFixed(2)} onFocus={() => { setEditing(true); setTargetDraft(target.toFixed(2)); }} onBlur={() => setEditing(false)} onChange={e => { setTargetDraft(e.target.value); setTarget(limboTarget(Number(e.target.value))); }} /> <em>x</em></p></div><div className="ol-steps"><Button variant="ghost" aria-label="Increase target" onClick={() => step(0.01)}><ChevronUp /></Button><Button variant="ghost" aria-label="Decrease target" onClick={() => step(-0.01)}><ChevronDown /></Button></div></div>
      <div className="ol-field" onClick={focusBoxInput}><div><span>Win Chance</span><p><input aria-label="Win Chance" inputMode="decimal" value={chanceEditing ? chanceDraft : limboChance(target).toFixed(8)} onFocus={() => { setChanceEditing(true); setChanceDraft(limboChance(target).toFixed(8)); }} onBlur={() => setChanceEditing(false)} onChange={e => { setChanceDraft(e.target.value); setTarget(limboTarget(99 / Math.max(0.000099, Number(e.target.value) || 0.000099))); }} /> <em>%</em></p></div><div className="ol-steps"><Button variant="ghost" aria-label="Increase chance" onClick={() => setTarget(t => limboTarget(99 / Math.min(99 / 1.01, limboChance(t) + 1)))}><ChevronUp /></Button><Button variant="ghost" aria-label="Decrease chance" onClick={() => setTarget(t => limboTarget(99 / Math.max(0.000099, limboChance(t) - 1)))}><ChevronDown /></Button></div></div>
      <label className="om-label">Profit on Win</label>
      <div className="ol-profit"><span>{(amount * target - amount).toFixed(2)}</span><Flag code="IN" size={18} /></div>
      <PlayModeTabs mode={mode} onChange={setMode} locked={autoRunning} />
    </div>
    </fieldset>
    {mode !== "manual" && <AutoRunner mode={mode} baseStake={amount} available={balance} runRound={runRound} onRunningChange={setAutoRunning} disabled={pending} />}
    <GameControlBar />
    <NativeGameInfo game="limbo" />
    <CasinoHistory game="limbo" />
  </div>;
}
