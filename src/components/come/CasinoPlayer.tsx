import { walletBet } from "@/lib/wallet-bet";
import { CasinoHistory } from "./CasinoHistory";
import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Coins } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { diceMultiplier, originalMinesMultiplier, SLOT_SYMBOLS, WHEEL, cardLabel, type CasinoMode } from "@/lib/casino-games";
import { casinoRpc } from "@/lib/casino-wallet";
import { useProfile, money } from "@/hooks/use-profile";
import { syncGameWallet } from "@/lib/game-wallet-cache";

const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)] ?? a[0];
export function CasinoPlayer({ mode, title }: { mode: CasinoMode; title: string }) {
  const qc = useQueryClient();
  const { data: profile } = useProfile();
  const coins = Number(profile?.balance ?? 0);
  const [bet, setBet] = useState(10);
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const slotsTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const clearRound = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    if (slotsTimer.current !== null) clearInterval(slotsTimer.current);
    slotsTimer.current = null;
  };
  useEffect(() => () => clearRound(), []);
  const [msg, setMsg] = useState("Bet chuno aur khelo — asli wallet se");
  const refresh = (balance?: number) => syncGameWallet(qc, { balance }, mode);
  const winText = (win: number, mult: number) => win ? `Jeet gaye ₹${win} (${mult}x)` : "Haar gaye, dobara try karo";
  /** Every round is debited and decided on the server; the browser only animates the result. */
  const round = async <T extends { balance?: number; win?: number; multiplier?: number }>(fn: string, args: Record<string, unknown>): Promise<T | null> => {
    if (pending.current) return null;
    if (bet > coins) { setMsg("Wallet mein balance kam hai — deposit karein"); return null; }
    pending.current = true; setBusy(true);
    try { const result = await casinoRpc<T>(fn, args); refresh(result.balance); return result; }
    catch (e) { setMsg(e instanceof Error ? e.message : "Kuch galat hua"); pending.current = false; setBusy(false); return null; }
  };
  const done = () => { pending.current = false; setBusy(false); };
  // mines
  const [roundId, setRoundId] = useState<string | null>(null); const [mines, setMines] = useState<number[] | null>(null); const [opened, setOpened] = useState<number[]>([]); const [boom, setBoom] = useState<number | null>(null);
  const live = roundId !== null && boom === null;
  const startMines = async () => { const r = await round<{ round: string; balance: number }>("casino_mines_start", { _bet: bet }); if (!r) return; done(); refresh(r.balance); setRoundId(r.round); setMines(null); setOpened([]); setBoom(null); setMsg("Tile kholo — 3 mines chhupe hain"); };
  const open = async (i: number) => { if (!live || opened.includes(i) || pending.current) return; pending.current = true; try { const r = await casinoRpc<{ boom: boolean; mines?: number[]; multiplier?: number; cashed?: boolean; win?: number; balance?: number }>("casino_mines_open", { _round: roundId, _tile: i }); if (r.cashed) { setOpened(o => [...o, i]); setMines(r.mines ?? []); setRoundId(null); refresh(r.balance); setMsg(winText(r.win ?? 0, r.multiplier ?? 0)); } else if (r.boom) { refresh(r.balance); setBoom(i); setMines(r.mines ?? []); setRoundId(null); setMsg("💥 Mine! Haar gaye"); } else { setOpened(o => [...o, i]); setMsg(`Cash out: ${r.multiplier}x`); } } catch (e) { setMsg(e instanceof Error ? e.message : "Kuch galat hua"); } finally { pending.current = false; } };
  const cashMines = async () => { if (!live || !opened.length || pending.current) return; pending.current = true; try { const r = await casinoRpc<{ win: number; multiplier: number; balance: number; mines: number[] }>("casino_mines_cash", { _round: roundId }); refresh(r.balance); setMines(r.mines); setRoundId(null); setMsg(winText(r.win, r.multiplier)); } catch (e) { setMsg(e instanceof Error ? e.message : "Kuch galat hua"); } finally { pending.current = false; } };
  // dice
  const [target, setTarget] = useState(50); const [roll, setRoll] = useState<number | null>(null);
  // wheel
  const [angle, setAngle] = useState(0);
  // slots
  const [reels, setReels] = useState(["💎", "7️⃣", "⭐"]);
  // updown / cards
  const [dice2, setDice2] = useState<[number, number] | null>(null);
  const [cards, setCards] = useState<string[]>([]);
  type R = { balance: number; win: number; multiplier: number };
  const playDice = async () => { const r = await round<R & { roll: number }>("casino_play", { _mode: "dice", _bet: bet, _target: target }); if (!r) return; done(); setRoll(r.roll); refresh(r.balance); setMsg(winText(r.win, r.multiplier)); };
  const spin = async () => { const r = await round<R & { index: number }>("casino_play", { _mode: "wheel", _bet: bet }); if (!r) return; setAngle(a => a - (a % 360) + 1440 + (360 - (r.index * 30 + 15))); timers.current.push(setTimeout(() => { done(); setMsg(winText(r.win, r.multiplier)); }, 2600)); };
  const playSlots = async () => { const r = await round<R & { reels: string[] }>("casino_play", { _mode: "slots", _bet: bet }); if (!r) return; let k = 0; slotsTimer.current = setInterval(() => { setReels([pick(SLOT_SYMBOLS) ?? "", pick(SLOT_SYMBOLS) ?? "", pick(SLOT_SYMBOLS) ?? ""]); if (++k > 8) { if (slotsTimer.current !== null) clearInterval(slotsTimer.current); slotsTimer.current = null; setReels(r.reels); done(); setMsg(winText(r.win, r.multiplier)); } }, 90); };
  const playUpDown = async (p: "down" | "seven" | "up") => { const r = await round<R & { dice: [number, number] }>("casino_play", { _mode: "updown", _bet: bet, _pick: p }); if (!r) return; done(); setDice2(r.dice); refresh(r.balance); setMsg(winText(r.win, r.multiplier)); };
  const playDT = async (p: "dragon" | "tie" | "tiger") => { const r = await round<R & { cards: number[] }>("casino_play", { _mode: "dragontiger", _bet: bet, _pick: p }); if (!r) return; done(); setCards(r.cards.map(cardLabel)); refresh(r.balance); setMsg(winText(r.win, r.multiplier)); };
  const playAB = async (p: "andar" | "bahar") => { const r = await round<R & { cards: number[]; winner: string }>("casino_play", { _mode: "andarbahar", _bet: bet, _pick: p }); if (!r) return; done(); setCards(r.cards.slice(0, 12).map(cardLabel)); refresh(r.balance); setMsg(`${r.winner.toUpperCase()} jeeta · ${winText(r.win, r.multiplier)}`); };
  return <div className="min-h-screen bg-night pb-8 font-mont text-night-text">
    <header className="flex h-16 items-center gap-3 border-b border-night-line px-4">
      <Button variant="ghost" size="icon" asChild><Link to="/casino" aria-label="Back to Casino"><ArrowLeft /></Link></Button>
      <h1 className="flex-1 truncate text-base font-semibold">{title}</h1>
      <span className="flex items-center gap-1 rounded-full bg-night-bar px-3 py-1 text-sm tabular-nums"><Coins className="h-4 w-4 text-brand-yellow" />{profile ? `₹${money(coins)}` : "—"}</span>
    </header>
    <p className="px-4 pt-2 text-center text-[11px] text-brand-green">REAL WALLET · bet wallet se katega, jeet wallet mein judegi</p>
    <div className="mx-3 mt-3 min-h-[300px] rounded-2xl bg-night-tile p-4">
      {mode === "mines" && <><div className="grid grid-cols-5 gap-2">{Array.from({ length: 25 }, (_, i) => <button key={i} type="button" aria-label={`Tile ${i + 1}`} onClick={() => open(i)} disabled={!live} className={`aspect-square rounded-lg text-xl ${boom === i ? "bg-brand-red" : opened.includes(i) ? "bg-brand-green/40" : !live && mines?.includes(i) ? "bg-brand-red/40" : "bg-night-bar"}`}>{boom === i || (!live && mines?.includes(i)) ? "💣" : opened.includes(i) ? "💎" : ""}</button>)}</div>
        <div className="mt-4 flex gap-2">{!live ? <Button className="flex-1 bg-brand-green" disabled={busy} onClick={startMines}>Start ({bet})</Button> : <Button className="flex-1 bg-brand-yellow text-ink" disabled={!opened.length} onClick={cashMines}>Cash out {Math.floor(bet * originalMinesMultiplier(opened.length, 3))}</Button>}</div></>}
      {mode === "dice" && <><p className="text-center text-6xl font-bold tabular-nums">{roll ?? "--"}</p><p className="mt-4 text-center text-sm">Roll under <b>{target}</b> · {diceMultiplier(target)}x</p><input aria-label="Target" type="range" min={5} max={95} value={target} onChange={e => setTarget(+e.target.value)} className="mt-3 w-full accent-brand-green" /><Button className="mt-4 w-full bg-brand-green" onClick={playDice}>Roll ({bet})</Button></>}
      {mode === "wheel" && <><div className="relative mx-auto mt-2 h-60 w-60"><span className="absolute left-1/2 top-[-6px] z-10 -translate-x-1/2 text-2xl text-brand-yellow">▼</span><div className="h-full w-full rounded-full border-4 border-brand-yellow transition-transform duration-[2500ms] ease-out" style={{ transform: `rotate(${angle}deg)`, background: `conic-gradient(${WHEEL.map((m, i) => `${m ? (m >= 3 ? "var(--color-brand-yellow)" : "var(--color-brand-green)") : "var(--color-night-bar)"} ${i * 30}deg ${(i + 1) * 30}deg`).join(",")})` }}>{WHEEL.map((m, i) => <span key={i} className="absolute left-1/2 top-1/2 text-xs font-bold" style={{ transform: `rotate(${i * 30 + 15}deg) translateY(-100px) translateX(-50%)` }}>{m ? `${m}x` : "0"}</span>)}</div></div><Button className="mt-5 w-full bg-brand-green" onClick={spin}>Spin ({bet})</Button></>}
      {mode === "slots" && <><div className="flex justify-center gap-3">{reels.map((r, i) => <span key={i} className="grid h-24 w-20 place-items-center rounded-xl bg-paper text-5xl">{r}</span>)}</div><p className="mt-3 text-center text-xs text-night-sub">💎20x · 7️⃣15x · ⭐10x · 🔔6x · 🍒4x · 🍋3x · koi 2 same 1.5x</p><Button className="mt-5 w-full bg-brand-green" onClick={playSlots}>Spin ({bet})</Button></>}
      {mode === "updown" && <><div className="flex justify-center gap-4 text-6xl">{(dice2 ?? [0, 0]).map((d, i) => <span key={i} className="grid h-20 w-20 place-items-center rounded-xl bg-paper text-4xl font-bold text-ink">{d || "?"}</span>)}</div><p className="mt-3 text-center">{dice2 ? `Total ${dice2[0] + dice2[1]}` : "2-6 Down · 7 · 8-12 Up"}</p><div className="mt-4 grid grid-cols-3 gap-2"><Button className="bg-brand-red" onClick={() => playUpDown("down")}>7 Down 2x</Button><Button className="bg-brand-yellow text-ink" onClick={() => playUpDown("seven")}>7 · 5x</Button><Button className="bg-brand-green" onClick={() => playUpDown("up")}>7 Up 2x</Button></div></>}
      {mode === "dragontiger" && <><div className="flex justify-around">{["Dragon", "Tiger"].map((s, i) => <div key={s} className="text-center"><p className="mb-2 text-sm">{s}</p><span className={`grid h-24 w-16 place-items-center rounded-lg bg-paper text-xl font-bold ${/[♥♦]/.test(cards[i] ?? "") ? "text-brand-red" : "text-ink"}`}>{cards[i] ?? "?"}</span></div>)}</div><div className="mt-5 grid grid-cols-3 gap-2"><Button className="bg-brand-red" onClick={() => playDT("dragon")}>Dragon 2x</Button><Button className="bg-brand-yellow text-ink" onClick={() => playDT("tie")}>Tie 8x</Button><Button className="bg-brand-green" onClick={() => playDT("tiger")}>Tiger 2x</Button></div></>}
      {mode === "andarbahar" && <><p className="text-center text-sm">Joker: <b className="text-brand-yellow">{cards[0] ?? "?"}</b></p><div className="mt-3 flex flex-wrap justify-center gap-1">{cards.slice(1).map((c, i) => <span key={i} className={`grid h-12 w-9 place-items-center rounded bg-paper text-xs font-bold ${i % 2 ? "outline outline-2 outline-brand-green" : "outline outline-2 outline-brand-red"} ${/[♥♦]/.test(c) ? "text-brand-red" : "text-ink"}`}>{c}</span>)}</div><div className="mt-5 grid grid-cols-2 gap-2"><Button className="bg-brand-red" onClick={() => playAB("andar")}>Andar 1.9x</Button><Button className="bg-brand-green" onClick={() => playAB("bahar")}>Bahar 1.9x</Button></div></>}
      <p role="status" className="mt-4 text-center text-sm">{msg}</p>
    </div>
    <div className="mx-3 mt-3 flex items-center gap-2">{[10, 50, 100, 500].map(v => <Button key={v} variant="ghost" disabled={busy || live} onClick={() => setBet(walletBet(v, coins))} className={`flex-1 border ${bet === v ? "border-brand-yellow text-brand-yellow" : "border-night-line"}`}>{v}</Button>)}</div>
    <CasinoHistory game={mode} />
  </div>;
}
