import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LADDERS, SNAKES, snakesMove, ludoTarget, ringSquare, LUDO_FINISH } from "@/lib/board-games";

const roll = () => 1 + Math.floor(Math.random() * 6);
function Shell({ title, status, onReset, children }: { title: string; status: string; onReset: () => void; children: React.ReactNode }) {
  return <div className="min-h-screen bg-night pb-8 font-mont text-night-text">
    <header className="flex h-16 items-center gap-3 border-b border-night-line px-4">
      <Button variant="ghost" size="icon" asChild><Link to="/games" aria-label="Back to Games"><ArrowLeft /></Link></Button>
      <h1 className="flex-1 text-base font-semibold">{title}</h1><span className="text-xs text-brand-green">FREE · VS COMPUTER</span>
      <Button variant="ghost" size="icon" aria-label="New game" onClick={onReset}><RotateCcw /></Button>
    </header>
    <p role="status" className="px-4 py-4 text-center">{status}</p>
    {children}
  </div>;
}
const Die = ({ v }: { v: number | null }) => <span className="grid h-12 w-12 place-items-center rounded-lg bg-paper text-2xl font-bold text-ink">{v ?? "–"}</span>;

export function SnakesPlayer() {
  const [pos, setPos] = useState<[number, number]>([0, 0]);
  const [turn, setTurn] = useState<0 | 1>(0);
  const [last, setLast] = useState<number | null>(null);
  const winner = pos[0] === 100 ? 0 : pos[1] === 100 ? 1 : null;
  const step = (who: 0 | 1) => { const r = roll(); setLast(r); setPos(p => { const n = [...p] as [number, number]; n[who] = snakesMove(p[who], r); return n; }); setTurn(who ? 0 : 1); };
  useEffect(() => { if (turn === 1 && winner === null) { const t = setTimeout(() => step(1), 700); return () => clearTimeout(t); } return undefined; }, [turn, winner]);
  const cells = Array.from({ length: 100 }, (_, i) => { const row = Math.floor(i / 10), col = i % 10; return (9 - row) * 10 + ((9 - row) % 2 ? 9 - col : col) + 1; });
  const status = winner !== null ? (winner ? "Computer wins" : "You win! 🎉") : turn ? "Computer rolling…" : "Your turn — roll the dice";
  return <Shell title="Snakes & Ladders" status={status} onReset={() => { setPos([0, 0]); setTurn(0); setLast(null); }}>
    <div role="group" aria-label="Board" className="mx-auto grid aspect-square w-full max-w-[430px] grid-cols-10 gap-px bg-night-line p-px">
      {cells.map(n => <div key={n} className={`relative flex aspect-square flex-col items-center justify-center text-[10px] ${SNAKES[n] ? "bg-brand-red/30" : LADDERS[n] ? "bg-brand-green/30" : (n % 2 ? "bg-night-tile" : "bg-night-bar")}`}>
        <span className="text-night-sub">{n}</span>
        {SNAKES[n] && <span className="text-[9px] text-brand-red">���{SNAKES[n]}</span>}
        {LADDERS[n] && <span className="text-[9px] text-brand-green">↑{LADDERS[n]}</span>}
        <span className="absolute inset-x-0 bottom-0.5 flex justify-center gap-0.5">{pos[0] === n && <i className="h-2.5 w-2.5 rounded-full bg-brand-yellow" />}{pos[1] === n && <i className="h-2.5 w-2.5 rounded-full bg-brand-red" />}</span>
      </div>)}
    </div>
    <div className="mt-5 flex items-center justify-center gap-4"><Die v={last} />
      <Button disabled={turn === 1 || winner !== null} onClick={() => step(0)} className="bg-brand-green px-8">Roll</Button></div>
    <p className="mt-4 text-center text-xs text-night-sub"><i className="mr-1 inline-block h-2.5 w-2.5 rounded-full bg-brand-yellow" />You {pos[0]} · <i className="mx-1 inline-block h-2.5 w-2.5 rounded-full bg-brand-red" />Computer {pos[1]}</p>
  </Shell>;
}

type Tokens = [number[], number[]];
const OFFSET = [0, 26];
export function LudoPlayer({ twoDice = false, title }: { twoDice?: boolean; title: string }) {
  const pendingMoves = useRef<ReturnType<typeof setTimeout>[]>([]);
  const cancelMoves = () => { pendingMoves.current.forEach(clearTimeout); pendingMoves.current = []; };
  const later = (action: () => void, delay: number) => { pendingMoves.current.push(setTimeout(action, delay)); };
  useEffect(() => () => cancelMoves(), []);
  const fresh = (): Tokens => [[0, 0, 0, 0], [0, 0, 0, 0]];
  const [tokens, setTokens] = useState<Tokens>(fresh);
  const [turn, setTurn] = useState<0 | 1>(0);
  const [dice, setDice] = useState<number[] | null>(null);
  const total = dice ? dice.reduce((a, b) => a + b, 0) : 0;
  const winner = tokens[0].every(s => s === LUDO_FINISH) ? 0 : tokens[1].every(s => s === LUDO_FINISH) ? 1 : null;
  const movable = (who: 0 | 1, d: number[]) => tokens[who].map((s, i) => ludoTarget(s, d.reduce((a, b) => a + b, 0), d) !== null ? i : -1).filter(i => i >= 0);
  const apply = (who: 0 | 1, i: number, d: number[]) => {
    const token = tokens[who][i];
    if (token === undefined) return;
    const target = ludoTarget(token, d.reduce((a, b) => a + b, 0), d);
    if (target === null) return;
    const next: Tokens = [[...tokens[0]], [...tokens[1]]];
    next[who][i] = target;
    const sq = ringSquare(target, OFFSET[who]!); const opp = who ? 0 : 1;
    if (sq && ![1, 9, 14, 22, 27, 35, 40, 48].includes(sq)) next[opp] = next[opp].map(s => ringSquare(s, OFFSET[opp]!) === sq ? 0 : s);
    setTokens(next); setDice(null);
    setTurn(d.includes(6) ? who : opp);
  };
  const doRoll = (who: 0 | 1) => {
    const d = twoDice ? [roll(), roll()] : [roll()];
    setDice(d);
    const m = movable(who, d);
    const first = m[0];
    if (first === undefined) later(() => { setDice(null); setTurn(who ? 0 : 1); }, 900);
    else if (who === 1) later(() => apply(1, m.reduce((b, i) => (tokens[1][i] ?? 0) > (tokens[1][b] ?? 0) ? i : b, first), d), 700);
    else if (m.length === 1) later(() => apply(0, first, d), 400);
  };
  useEffect(() => { if (turn === 1 && winner === null && !dice) { const t = setTimeout(() => doRoll(1), 700); return () => clearTimeout(t); } return undefined; }, [turn, winner, dice]);
  // 52 ring squares around a 14x14 grid edge.
  const edge = Array.from({ length: 52 }, (_, k) => k < 13 ? [0, k] : k < 26 ? [k - 13, 13] : k < 39 ? [13, 13 - (k - 26)] : [13 - (k - 39), 0]);
  const at = (sq: number) => ([0, 1] as const).flatMap(w => tokens[w].map((s, i) => ringSquare(s, OFFSET[w]!) === sq ? { w, i } : null).filter(Boolean) as { w: 0 | 1; i: number }[]);
  const myMoves = turn === 0 && dice ? movable(0, dice) : [];
  const status = winner !== null ? (winner ? "Computer wins" : "You win! 🎉") : turn ? "Computer's turn…" : dice ? (myMoves.length ? "Tap a highlighted token" : "No move") : "Your turn — roll";
  return <Shell title={title} status={status} onReset={() => { cancelMoves(); setTokens(fresh()); setTurn(0); setDice(null); }}>
    <div className="relative mx-auto grid aspect-square w-full max-w-[430px] grid-cols-[repeat(14,1fr)] grid-rows-[repeat(14,1fr)] gap-px p-1">
      {edge.map(([r, c], k) => { const sq = k + 1; const here = at(sq); return <div key={sq} style={{ gridRow: r! + 1, gridColumn: c! + 1 }} className={`flex items-center justify-center rounded-sm ${sq === 1 ? "bg-brand-yellow/40" : sq === 27 ? "bg-brand-red/40" : [9, 14, 22, 35, 40, 48].includes(sq) ? "bg-brand-green/30" : "bg-night-tile"}`}>
        {here.map(({ w, i }) => <Button key={`${w}${i}`} variant="ghost" aria-label={`${w ? "Computer" : "Your"} token ${i + 1}`} disabled={w === 1 || !myMoves.includes(i)} onClick={() => apply(0, i, dice!)} className={`h-3/4 w-3/4 min-w-0 rounded-full p-0 ${w ? "bg-brand-red" : "bg-brand-yellow"} ${w === 0 && myMoves.includes(i) ? "ring-2 ring-night-text" : ""}`} />)}
      </div>; })}
      <div style={{ gridRow: "2 / 14", gridColumn: "2 / 14" }} className="flex flex-col justify-center gap-4 p-3">
        {([0, 1] as const).map(w => <div key={w}><p className="mb-1 text-xs text-night-sub">{w ? "Computer" : "You"}</p><div className="flex gap-2">{tokens[w].map((s, i) => <Button key={i} variant="ghost" aria-label={`${w ? "Computer" : "Your"} token ${i + 1} at ${s}`} disabled={w === 1 || !myMoves.includes(i)} onClick={() => apply(0, i, dice!)} className={`h-auto min-w-0 flex-1 flex-col rounded-lg p-1 text-[10px] ${w ? "bg-brand-red/30" : "bg-brand-yellow/30"} ${w === 0 && myMoves.includes(i) ? "ring-2 ring-night-text" : ""}`}><b className="text-sm">{s === 0 ? "Home" : s === LUDO_FINISH ? "★" : s > 51 ? `Lane ${s - 51}` : s}</b></Button>)}</div></div>)}
      </div>
    </div>
    <div className="mt-5 flex items-center justify-center gap-3">{(dice ?? (twoDice ? [null, null] : [null])).map((v, i) => <Die key={i} v={v} />)}
      <Button disabled={turn === 1 || !!dice || winner !== null} onClick={() => doRoll(0)} className="bg-brand-green px-8">Roll{dice ? ` ${total}` : ""}</Button></div>
    <p className="mt-3 px-6 text-center text-xs text-night-sub">6 se token bahar aata hai, 6 par dobara chance. Same square par aakar computer ka token ghar bhejo. Green squares safe hain.</p>
  </Shell>;
}
