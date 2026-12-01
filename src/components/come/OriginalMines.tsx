import { AutoRunner } from "./AutoRunner";
import { PlayModeTabs, type PlayMode } from "./PlayModeTabs";
import { GameControlBar } from "./GameControlBar";
import { NativeGameInfo } from "./NativeGameInfo";
import { quotedPayout } from "@/lib/native-game-rules";
import { WalletBetAmount } from "./WalletBetAmount";
import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TopHeader } from "@/components/come/TopHeader";
import { Flag } from "@/components/come/Flag";
import { CategoryBar } from "@/components/come/CategoryBar";
import { useQueryClient } from "@tanstack/react-query";
import { originalMinesMultiplier } from "@/lib/casino-games";
import { casinoRpc } from "@/lib/casino-wallet";
import { playSound, prepareGameAudio } from "@/lib/game-sound";
import { useProfile } from "@/hooks/use-profile";
import { CasinoHistory } from "@/components/come/CasinoHistory";
import { syncGameWallet } from "@/lib/game-wallet-cache";
import cellIdle from "@/assets/mines/cell-idle.png.asset.json";
import gem from "@/assets/mines/gem.png.asset.json";
import gemGreen from "@/assets/mines/gem-green.png.asset.json";
import mineBoom from "@/assets/mines/mine-exploded.png.asset.json";
import gemCount from "@/assets/mines/gem-quantity-display.png.asset.json";
import mineCount from "@/assets/mines/mine-quantity-display.png.asset.json";
import arrowL from "@/assets/mines/arrow-left.png.asset.json";
import arrowR from "@/assets/mines/arrow-right-active.png.asset.json";
import "./original-mines.css";
import "./native-game-matching.css";

/** Replica of the original Come Mines screen; real wallet — mines, debit and payout are decided server-side. */
export function OriginalMines() {
  const qc = useQueryClient();
  const { data: profile } = useProfile();
  const coins = Number(profile?.balance ?? 0);
  const [roundId, setRoundId] = useState<string | null>(null);
  const busy = useRef(false);
  const refresh = (balance?: number) => syncGameWallet(qc, { balance }, "mines");
  const fail = (e: unknown) => setMsg(e instanceof Error ? e.message : "Kuch galat hua");
  const [amount, setAmount] = useState(1);
  const [count, setCount] = useState(3);
  const [autoRunning, setAutoRunning] = useState(false);
  const [mode, setMode] = useState<PlayMode>("manual");
  const [board, setBoard] = useState<number[] | null>(null);
  const [opened, setOpened] = useState<number[]>([]);
  const [boom, setBoom] = useState<number | null>(null);
  const [page, setPage] = useState(0);
  const [msg, setMsg] = useState("");
  const live = !!board && boom === null;
  const strip = useRef<HTMLDivElement>(null);
  const ladder = Array.from({ length: 25 - count }, (_, i) => ({ n: i + 1, x: originalMinesMultiplier(i + 1, count) }));
  const pages = Math.ceil(ladder.length / 5);
  useEffect(() => { setPage(Math.min(Math.floor(Math.max(opened.length - 1, 0) / 5), pages - 1)); }, [opened.length, pages]);
  type Cash = { win: number; balance: number; mines: number[] };
  const bet = async () => {
    if (busy.current) return;
    prepareGameAudio("mines");
    if (live) { // cash out
      if (!opened.length || !roundId) return;
      busy.current = true;
      try { const r = await casinoRpc<Cash>("casino_mines_cash", { _round: roundId }); setBoard(r.mines); setRoundId(null); refresh(r.balance); setBoom(-1); } catch (e) { fail(e); } finally { busy.current = false; }
      return;
    }
    const amt = Math.round(amount * 100) / 100;
    if (amt > coins || amt < 1) { setMsg(amt < 1 ? "Minimum bet ₹1" : "Insufficient balance"); return; }
    busy.current = true;
    try {
      const r = await casinoRpc<{ round: string; balance: number }>("casino_mines_start", { _bet: amt, _count: count });
      refresh(r.balance); setRoundId(r.round); setBoard([]); setOpened([]); setBoom(null); setMsg("");
    } catch (e) { fail(e); } finally { busy.current = false; }
  };
  const open = async (i: number) => {
    if (!live || !roundId || opened.includes(i) || busy.current) return;
    busy.current = true;
    try {
      const r = await casinoRpc<{ boom: boolean; mines?: number[]; cashed?: boolean } & Partial<Cash>>("casino_mines_open", { _round: roundId, _tile: i });
      if (r.boom) { refresh(r.balance); playSound("lose", "mines"); setBoard(r.mines ?? []); setRoundId(null); setBoom(i); }
      else { playSound("tick", "mines"); setOpened(o => [...o, i]); if (r.cashed) { setBoard(r.mines ?? []); setRoundId(null); refresh(r.balance); setBoom(-1); } }
    } catch (e) { fail(e); } finally { busy.current = false; }
  };
  const runRound = async (stake: number) => {
    if (busy.current || live) return null;
    const amt = Math.round(stake * 100) / 100;
    if (amt < 1 || amt > coins) { setMsg("Insufficient balance"); return null; }
    busy.current = true; prepareGameAudio("mines");
    try {
      const start = await casinoRpc<{ round: string; balance: number }>("casino_mines_start", { _bet: amt, _count: count });
      refresh(start.balance); setAmount(amt); setRoundId(start.round); setBoard([]); setOpened([]); setBoom(null);
      for (let tile = 0; tile < Math.min(3, 25 - count); tile++) {
        const result = await casinoRpc<{ boom: boolean; mines?: number[]; cashed?: boolean; win?: number; balance?: number }>("casino_mines_open", { _round: start.round, _tile: tile });
        if (result.boom || result.cashed) {
          setBoard(result.mines ?? []); setRoundId(null); setBoom(result.boom ? tile : -1); refresh(result.balance);
          playSound(result.boom ? "lose" : "win", "mines");
          return { win: result.win ?? 0, ...(typeof result.balance === "number" ? { balance: result.balance } : {}) };
        }
        setOpened(list => [...list, tile]);
      }
      const result = await casinoRpc<Cash>("casino_mines_cash", { _round: start.round });
      setBoard(result.mines); setRoundId(null); setBoom(-1); refresh(result.balance); playSound("win", "mines");
      return { win: result.win, balance: result.balance };
    } catch (e) { fail(e); return null; } finally { busy.current = false; }
  };
  const tile = (i: number) => {
    const shown = board && boom !== null;
    if (boom === i || (shown && board?.includes(i))) return <img src={mineBoom.url} alt="mine" className={`h-full w-full ${boom === i ? "" : "opacity-50"}`} />;
    if (opened.includes(i)) return <img src={gemGreen.url} alt="gem" className="h-full w-full" />;
    if (shown) return <img src={gemGreen.url} alt="gem" className="h-full w-full opacity-40" />;
    return <img src={cellIdle.url} alt="grid" className="h-full w-full" />;
  };
  return <div className="om native-matched native-mines min-h-screen pb-10 font-mont">
    <TopHeader /><CategoryBar />
    <div className="native-mines-stage">
    <div className="om-strip">
      <Button variant="ghost" aria-label="Previous" disabled={page === 0} onClick={() => setPage(p => Math.max(p - 1, 0))}><img src={arrowL.url} alt="" /></Button>
      <div ref={strip} className="om-ladder">{ladder.slice(page * 5, page * 5 + 5).map(s => <div key={s.n} className={opened.length === s.n ? "on" : ""}><span>{s.n} <img src={gem.url} alt="" /></span><b>x{s.x.toFixed(2)}</b></div>)}</div>
      <Button variant="ghost" aria-label="Next" disabled={page >= pages - 1} onClick={() => setPage(p => Math.min(p + 1, pages - 1))}><img src={arrowR.url} alt="" /></Button>
    </div>
    <div className="om-grid">{Array.from({ length: 25 }, (_, i) => <Button key={i} variant="ghost" aria-label={`Tile ${i + 1}`} disabled={!live || autoRunning} onClick={() => open(i)}>{tile(i)}</Button>)}</div>
    <div className="om-counts"><div><img src={gemCount.url} alt="gems" /><span>{25 - count - opened.length}</span></div>{live && <Button className="om-random" disabled={autoRunning} onClick={() => { const left = Array.from({ length: 25 }, (_, i) => i).filter(i => !opened.includes(i)); const pick = left[Math.floor(Math.random() * left.length)]; if (pick !== undefined) open(pick); }}>Random Pick</Button>}<div><img src={mineCount.url} alt="mines" /><span>{String(count).padStart(2, "0")}</span></div></div>
    </div>
    {msg && <p role="status" className="om-msg">{msg}</p>}
    <fieldset className="om-manual-lock" disabled={autoRunning}>
    <div className="om-panel">
      {(mode === "manual" || live) && <Button className="om-bet" onClick={bet} disabled={live && !opened.length}>{live ? (opened.length ? `Cashout ₹${quotedPayout(amount, originalMinesMultiplier(opened.length, count)).toFixed(2)}` : "Cashout") : "Bet"}</Button>}
      <WalletBetAmount amount={amount} balance={coins} onChange={setAmount} disabled={live} />
      <label className="om-label" htmlFor="om-count">Number of Mines</label>
      <div className="om-select"><select id="om-count" disabled={live} value={count} onChange={e => setCount(+e.target.value)}>{Array.from({ length: 24 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select><ChevronDown className="h-5 w-5" /></div>
      <PlayModeTabs mode={mode} onChange={setMode} locked={autoRunning} />
    </div>
    </fieldset>
    {mode !== "manual" && <AutoRunner mode={mode} baseStake={amount} available={coins} runRound={runRound} onRunningChange={setAutoRunning} disabled={live} />}
    <GameControlBar />
    <NativeGameInfo game="mines" />
    <CasinoHistory game="mines" />
  </div>;
}
