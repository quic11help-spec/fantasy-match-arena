import { NativeGameInfo } from "./NativeGameInfo";
import { AutoRunner } from "./AutoRunner";
import { GameControlBar } from "./GameControlBar";
import { WalletBetAmount } from "./WalletBetAmount";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { TopHeader } from "@/components/come/TopHeader";
import { CategoryBar } from "@/components/come/CategoryBar";
import { CasinoHistory } from "@/components/come/CasinoHistory";
import { SLOT_SYMBOLS } from "@/lib/casino-games";
import { useWalletRound } from "@/hooks/use-wallet-round";
import { prepareGameAudio } from "@/lib/game-sound";
import { Flag } from "./Flag";
import { GameIntro } from "./GameIntro";
import gemsArt from "@/assets/casino/gems.webp.asset.json";
import "./native-game-matching.css";
import "./provider-games.css";

/** Fortune Gems family (all "slots" engine games): reels are a replay of the server-decided result. */
export function OriginalGems({ title = "Fortune Gems", art = gemsArt }: { title?: string; art?: { url: string } }) {
  const { balance, msg, run, settled, pending } = useWalletRound("slots");
  const [autoRunning, setAutoRunning] = useState(false);
  const [amount, setAmount] = useState(10);
  const [reels, setReels] = useState<string[]>(SLOT_SYMBOLS.slice(0, 3));
  const [spinning, setSpinning] = useState(false);
  const spin = async () => {
    if (spinning || autoRunning) return;
    prepareGameAudio("slots"); setSpinning(true);
    try {
      const r = await run<{ reels: string[]; win: number; balance: number }>("casino_play", amount, { _mode: "slots" });
      if (r) { setReels(r.reels); settled(r.win, false, r); }
    } finally { setSpinning(false); }
  };
  return <div className="om native-matched native-gems min-h-screen pb-10 font-mont">
    <TopHeader /><CategoryBar />
    <GameIntro game={title.toLowerCase().replace(/[^a-z0-9]+/g, "-")} title={title} />
    <div className="ng-stage">
      <img src={art.url} alt="" className="ng-frame-art" />
      <div className="ng-reels">{reels.map((s, i) => <span key={i} className={`ng-reel ${spinning ? "spin" : ""} ${!spinning && i === 0 && s === reels[1] && s === reels[2] ? "hit" : ""}`}>{s}</span>)}</div>
      <div className="ng-payline"><span>💎 20x</span><span>7️⃣ 15x</span><span>⭐ 10x</span><span>🔔 6x</span><span>🍒 4x</span><span>🍋 3x</span><span>any pair 1.5x</span></div>
    </div>
    {msg && <p role="status" className="om-msg">{msg}</p>}
    <fieldset className="om-manual-lock" disabled={autoRunning || pending}><div className="om-panel">
      <Button className="om-bet" onClick={spin} disabled={spinning}>Spin</Button>
      <WalletBetAmount amount={amount} balance={balance} onChange={setAmount} disabled={spinning} />
      <label className="om-label">Profit on Win</label>
      <div className="ol-profit"><span>—</span><Flag code="IN" size={18} /></div>
    </div></fieldset>
      <AutoRunner baseStake={amount} available={balance} onRunningChange={setAutoRunning} disabled={pending || spinning} runRound={async (stake) => {
        const r = await run<{ reels: string[]; win: number; balance: number }>("casino_play", stake, { _mode: "slots" });
        if (!r) return null;
        setReels(r.reels); settled(r.win, false, r);
        return { win: r.win, balance: r.balance };
      }} />
      <GameControlBar />
    <NativeGameInfo game="gems" />
    <CasinoHistory game="slots" />
  </div>;
}
