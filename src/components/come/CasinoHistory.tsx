import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown, ChevronRight, Clock } from "lucide-react";
import { casinoRpc } from "@/lib/casino-wallet";
import { Flag } from "@/components/come/Flag";
import { SiteFooter } from "@/components/come/SiteFooter";

type Row = { id: string; game: string; bet: number; multiplier: number; payout: number; created_at: string };
export const casinoHistoryKey = (game: string) => ["casino-history", game];
const trim = (n: number) => String(Number(n.toFixed(2)));
const COUNTS = [10, 20, 30] as const;

/** Original "My Bets" table: the signed-in player's own settled rounds (server-scoped to auth.uid()), then the site footer the source shows under every game. */
export function CasinoHistory({ game }: { game: string }) {
  const [count, setCount] = useState<number>(10);
  const { data = [] } = useQuery({ queryKey: casinoHistoryKey(game), queryFn: () => casinoRpc<Row[]>("casino_my_rounds", { _game: game }) });
  return <>
    <section className="od-hist" aria-label="My bets">
      <div className="od-hist-head">
        <p className="od-hist-title">My Bets</p>
        <label><select aria-label="Rows shown" value={count} onChange={e => setCount(Number(e.target.value))}>{COUNTS.map(c => <option key={c} value={c}>{c}</option>)}</select><ChevronDown aria-hidden /></label>
      </div>
      <div className="od-hist-card">
        <div className="od-hist-cols"><span>Time</span><span>Multiplier</span><span>Payout</span></div>
        {!data.length ? <p className="od-hist-empty">No Data</p> : data.slice(0, count).map(r => {
          const won = Number(r.payout) > 0;
          return <div key={r.id} className="od-hist-row">
            <span><Clock aria-hidden />{new Date(r.created_at).toLocaleTimeString("en-GB", { hour12: false })}</span>
            <span>x{won ? trim(Number(r.multiplier)) : 0}</span>
            <b className={won ? "win" : ""}>{won ? trim(Number(r.payout)) : `-${trim(Number(r.bet))}`}<Flag code="IN" size={11} /><ChevronRight aria-hidden /></b>
          </div>;
        })}
      </div>
    </section>
    <div className="mt-6" style={{ zoom: 0.88 }}><SiteFooter /></div>
  </>;
}
