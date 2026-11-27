import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronsDown } from "lucide-react";
import trophy from "@/assets/score-trophy.webp.asset.json";
import { Button } from "@/components/ui/button";
import { Flag } from "./Flag";
import { getScorecard } from "@/lib/cricket.functions";
import type { Match } from "./MatchCard";
export function MatchResultHeader({ match, prize, entry, onBack }: { match: Match; prize?: string; entry?: number; onBack: () => void }) {
  const [open, setOpen] = useState(false);
  const id = match.providerId || (/^[0-9a-f-]{30,}$/i.test(match.id) ? match.id : "");
  const { data: scorecard = [] } = useQuery({ queryKey: ["scorecard", id], enabled: !!id && (open || (!!match.footer && !match.score?.a)), queryFn: () => getScorecard({ data: { id } }), staleTime: 60_000 });
  const total = (side: Match["a"], i: number) => {
    const inn = scorecard.find((x) => x.name.toLowerCase().startsWith(side.name.toLowerCase())) ?? scorecard.filter((x) => !/2nd|second/i.test(x.name) || scorecard.length > 2)[i];
    return inn?.total ? inn.total.replace("/", "-") : "";
  };
  return <section className="result-header text-night-text">
    <div className={`result-heading${entry !== undefined ? " has-entry" : ""}`}><Button variant="ghost" size="icon" aria-label="Back" onClick={onBack}><ChevronLeft className="!h-7 !w-7" strokeWidth={1.6} /></Button><div><h1 className={`font-bold${prize ? "" : " result-fixture-title"}`}>{prize || <>{match.a.code} <span className="font-normal">v</span> {match.b.code}</>}</h1>{entry !== undefined && <p className="text-[13px] text-night-sub">₹{entry}</p>}</div><span className="result-state">● {match.footer ? "COMPLETED" : match.time === "Live" ? "LIVE" : "UPCOMING"}</span><span className="result-points-icon">PTS</span></div>
    <div className="result-score"><div className="result-score-top"><img src={trophy.url} alt="" className="result-score-symbol" />{[match.a, match.b].map((side, i) => <div key={side.code} className={`flex min-w-0 items-center ${i ? "flex-row-reverse text-right" : ""}`}><Flag code={side.flag} img={side.img} team={side.code} size={36} /><div><p className="font-bold">{side.code}</p>{(() => { const v = (i ? match.score?.b : match.score?.a) || total(side, i); const m = v.match(/^(\S+)\s*(\(.*\))?$/); return <p className="!text-night-text">{m ? <>{m[1]} <span className="text-night-sub">{m[2] ?? ""}</span></> : v || "—"}</p>; })()}</div></div>)}</div><p className="result-status">{match.status || (match.footer && !/Teams? ·/.test(match.footer) ? match.footer : match.footer ? "Match completed" : match.day)}</p></div>
    <Button variant="ghost" onClick={() => setOpen(!open)} className="result-scorecard flex">Scorecard <ChevronsDown className={open ? "rotate-180" : ""} /></Button>
    {open && <div className="mt-4 space-y-4 text-[12px]">{!scorecard.length && <p className="text-night-sub">Scorecard unavailable</p>}{scorecard.map((inn) => <div key={inn.name}><p className="font-bold">{inn.name} {inn.total}</p><table className="mt-2 w-full"><tbody>{inn.bat.map((p, i) => <tr key={i} className="border-t border-night-line"><td className="py-1">{p[0]}</td><td className="text-right">{p[1]} ({p[2]})</td></tr>)}</tbody></table></div>)}</div>}
  </section>;
}
