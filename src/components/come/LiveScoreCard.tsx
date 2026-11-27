import { useQuery } from "@tanstack/react-query";
import { ChevronsDown } from "lucide-react";
import { Flag } from "@/components/come/Flag";
import type { Match } from "@/components/come/MatchCard";
import { getLiveSnapshot } from "@/lib/cricket.functions";
import { projectedScore, type LiveSnapshot } from "@/lib/live-snapshot";
import { LIVE_POINTS_REFRESH_MS } from "@/lib/live-refresh";

function BallChip({ t }: { t: string }) {
  const kind = t === "W" ? "is-wicket" : t === "4" ? "is-four" : t === "6" ? "is-six" : "";
  return <span className={`live-ball ${kind}`}>{t === "0" ? <span className="h-2 w-2 rounded-full bg-current" /> : t}</span>;
}

const shortBowler = (n: string) => { const w = n.trim().split(/\s+/); return w.length > 1 && w[0] ? `${w[0][0]} ${w[w.length - 1]}` : n; };
function BowlIcon() { return <svg viewBox="0 0 16 16" className="lsc-ico" aria-hidden><circle cx="9.5" cy="6.5" r="4.6" fill="currentColor" /><path d="M6.4 9.8 2 14.2M8 11.4l-2.6 2.6M4.6 8.4 2.4 10.6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" /></svg>; }
function BatIcon() { return <svg viewBox="0 0 16 16" className="lsc-ico" aria-hidden><path d="M12.6 1.8 14.2 3.4 6 11.6 4.4 10Z" fill="currentColor" /><path d="M4.6 11.4 2.2 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>; }
/** Reference-style live score card: batting side, bowler, last balls, batters and projection. */
export function LiveScoreCard({ m, apiId, open, onToggle, referenceSnapshot }: { m: Match; apiId: string; open: boolean; onToggle: () => void; referenceSnapshot?: LiveSnapshot | undefined }) {
  const { data: apiSnap } = useQuery<LiveSnapshot | null>({
    queryKey: ["live-snapshot", apiId], enabled: !!apiId, staleTime: 5_000, refetchInterval: LIVE_POINTS_REFRESH_MS,
    queryFn: () => getLiveSnapshot({ data: { id: apiId } }),
    placeholderData: (prev) => prev, // keep last good snapshot on refresh failures
  });
  const snap = referenceSnapshot ?? apiSnap;
  const bIn = !!m.score?.b;
  const team = bIn ? m.b : m.a;
  const score = (bIn ? m.score?.b : m.score?.a) ?? "";
  const [, runs, overs] = /^(\d+\/\d+)\s*\(([\d.]+)\)/.exec(score) ?? [];
  const proj = projectedScore(score, /odi|50/i.test(m.format ?? "") ? 50 : /t10/i.test(m.format ?? "") ? 10 : 20);
  const [b1, b2] = snap?.batters ?? [];
  return (
    <div className="relative">
      <div className="live-score-card lsc">
        <span className="lsc-flag"><Flag code={team.flag} team={team.code} size={36} /></span>
        <p className="lsc-code">{team.code}</p>
        <p className="lsc-score">{runs ? runs.replace("/", "-") : score || "Yet to bat"}{overs && <span> ({overs})</span>}</p>
        {snap?.bowler && <p className="lsc-bowler"><BowlIcon />{shortBowler(snap.bowler.name)}: {snap.bowler.wickets}/{snap.bowler.runs} ({snap.bowler.overs})</p>}
        {!!snap?.recent.length && <div className="lsc-balls">{snap.recent.map((t, i) => <BallChip key={i} t={t} />)}</div>}
        {(b1 || b2) && <div className="lsc-bats">{[b1, b2].map((b, i) => b ? <div key={i} className={`live-batter ${b.striker ? "is-striker" : ""}`}><span className="min-w-0 truncate">{b.striker && <BatIcon />}{shortBowler(b.name)}{b.striker && "*"}</span><span className="shrink-0 tabular-nums">{b.runs} ({b.balls})</span></div> : <span key={i} />)}</div>}
        <div className="live-score-foot">{referenceSnapshot ? m.status : proj ? `Projected score: ${proj.runs} @ ${proj.rpo} RPO` : m.status || "Score updates automatically"}</div>
      </div>
      <button type="button" onClick={onToggle} className="live-scorecard-tab">
        Scorecard <ChevronsDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
    </div>
  );
}
