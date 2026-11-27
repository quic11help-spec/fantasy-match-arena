import { useState } from "react";
import { useSwipe } from "@/hooks/use-swipe";
import { ChevronLeft, ChevronRight, ChevronDown, X, Eye, Info, PlusCircle, MinusCircle, ArrowDown, Shirt } from "lucide-react";
import { toast } from "sonner";
import type { Match } from "./MatchCard";
import { Flag } from "./Flag";
import { PlayerPortrait } from "./TeamPitch";
import { TimeLeft } from "./TimeLeft";
import { shortName, ROLES, validUserTeam, teamRuleError, addPlayerError } from "@/lib/contest-model";
import type { SelectionPlayer } from "@/lib/reference-squad";
import { referenceVenue, venueAvg } from "@/lib/reference-stats";

/** Bowling-type marks from the phone reference (spinner = spinning ball, pacer = ball with speed lines). */
function SpinIcon() {
  return <svg viewBox="0 0 16 16" className="tb-kind" aria-label="Spinner"><circle cx="7.5" cy="9" r="5" /><path d="M4.2 6.2c2-1.6 4.6-1.6 6.6 0" /><path d="M10.5 3.2 13.4 4l-.6 2.8" /></svg>;
}
function PaceIcon() {
  return <svg viewBox="0 0 16 16" className="tb-kind" aria-label="Pacer"><circle cx="9.5" cy="6.5" r="4.6" /><path d="M6.4 9.8 2 14.2M8 11.4l-2.6 2.6M4.6 8.4 2.4 10.6" /><path d="M7.2 3.3c1.4 1.4 1.8 3.5 1 5.4" /></svg>;
}
const Kind = ({ p }: { p: SelectionPlayer }) => p.bowlKind === "spin" ? <SpinIcon /> : p.bowlKind === "pace" ? <PaceIcon /> : null;
const nm = (p: SelectionPlayer) => p.short ?? shortName(p.name);
const pct = (v?: number) => v === undefined ? "—" : `${v}%`;

type Props = {
  match: Match; teamNo: number; pool: SelectionPlayer[]; view: "players" | "captains";
  selected: SelectionPlayer[]; setSelected: (p: SelectionPlayer[]) => void;
  captain: string; vice: string; setCaptain: (id: string) => void; setVice: (id: string) => void;
  onBack: () => void; onNext: () => void; onPreview: () => void; onSave: () => void; busy: boolean;
};

export function TeamBuilder(props: Props) {
  const { match, pool, view, selected, setSelected, captain, vice, setCaptain, setVice, onBack, onNext, onPreview, onSave, busy } = props;
  const [role, setRole] = useState("Past Lineup"), [sort, setSort] = useState("Credits"), [cSort, setCSort] = useState("Type"), [sheet, setSheet] = useState(false);
  const isSel = (p: SelectionPlayer) => selected.some((s) => s.id === p.id);
  const toggle = (p: SelectionPlayer) => {
    if (isSel(p)) { setSelected(selected.filter((x) => x.id !== p.id)); return; }
    const err = addPlayerError(selected, p); if (err) { toast.error(err); return; }
    setSelected([...selected, p]);
  };
  const sideCode = (p: SelectionPlayer) => (p.side === match.a.name ? match.a.code : match.b.code);
  const countA = selected.filter((p) => p.side === match.a.name).length, countB = selected.length - countA;
  const pickC = (id: string) => { setCaptain(id); if (vice === id) setVice(""); };
  const pickVC = (id: string) => { setVice(id); if (captain === id) setCaptain(""); };
  const canNext = validUserTeam(selected);
  const why = () => selected.length < 11 ? `Select ${11 - selected.length} more player${selected.length === 10 ? "" : "s"}` : teamRuleError(selected) ?? "Team is not valid";
  const next = () => (canNext ? onNext() : toast.error(why()));

  const bar = <header className="rf-matchbar tb-bar">
    <button type="button" aria-label="Back to contests" onClick={view === "captains" ? onBack : onBack}><ChevronLeft strokeWidth={1.6} /></button>
    <div><h1><b>Create Team</b></h1><TimeLeft m={match} /></div>
    <span className="tb-pts" aria-label="Points system">PTS</span>
  </header>;

  // Hooks must run before the captains early return. Original app: swiping the player list moves between Past Lineup → WK → BAT → AR → BOWL.
  const tabs = ["Past Lineup", ...ROLES.map((r) => r.key)];
  const swipe = useSwipe(() => setRole((r) => tabs[Math.min(tabs.length - 1, tabs.indexOf(r) + 1)]!), () => setRole((r) => tabs[Math.max(0, tabs.indexOf(r) - 1)]!), 50);

  if (view === "captains") {
    const order = ["AR", "BOWL", "BAT", "WK"];
    const rows = [...selected].sort((a, b) => cSort === "Points" ? (b.pastPoints ?? 0) - (a.pastPoints ?? 0)
      : cSort === "% Captain By" ? (b.captainPercent ?? -1) - (a.captainPercent ?? -1)
      : cSort === "% Vice Captain By" ? (b.vicePercent ?? -1) - (a.vicePercent ?? -1)
      : order.indexOf(a.role ?? "") - order.indexOf(b.role ?? "") || (b.pastPoints ?? 0) - (a.pastPoints ?? 0));
    return <div className="tb">
      {bar}
      <section className="tb-head is-captains">
        <p className="tb-cv-title">Select Captain and Vice Captain</p>
        <div className="tb-cv-info"><div><i>C</i><p>Captain gets<br /><b>2x (double) points</b></p></div><span /><div><i>VC</i><p>Vice Captain gets<br /><b>1.5x points</b></p></div></div>
      </section>
      <Chips items={["Type", "Points", "% Captain By", "% Vice Captain By"]} active={cSort} onPick={setCSort} />
      <div className="tb-cols is-cv"><span>Type</span><span>Points</span><span>% C</span><span>% VC</span></div>
      {rows.map((p) => <div key={p.id} className="tb-cv-row">
        <Info className="tb-info" strokeWidth={1.3} />
        <div className="tb-art"><PlayerPortrait player={p} /></div>
        <span className="tb-tag2"><b>{sideCode(p)}</b><em>{p.role}</em></span>
        <b className="tb-cv-name">{nm(p)}<Kind p={p} /></b>
        <span className="tb-cv-pts">{p.pastPoints ?? "—"} pts</span>
        <button type="button" className="tb-cv c" aria-pressed={captain === p.id} onClick={() => pickC(p.id)}>{captain === p.id ? "2x" : "C"}</button><span className="tb-cv-p c">{pct(p.captainPercent)}</span>
        <button type="button" className="tb-cv vc" aria-pressed={vice === p.id} onClick={() => pickVC(p.id)}>{vice === p.id ? "1.5x" : "VC"}</button><span className="tb-cv-p vc">{pct(p.vicePercent)}</span>
      </div>)}
      <Legend />
      <div className="tb-float is-cv"><div className="tb-pill"><button type="button" onClick={onPreview}><Eye strokeWidth={2.2} />PREVIEW</button><i /><button type="button" onClick={() => setSheet(true)}><Shirt strokeWidth={1.8} />PAST LINEUP</button></div><button type="button" className="tb-go" disabled={!captain || !vice || busy} onClick={onSave}>SAVE</button></div>
      {sheet && <BattingSheet {...props} close={() => setSheet(false)} pickC={pickC} pickVC={pickVC} sideCode={sideCode} />}
    </div>;
  }

  const list = pool.filter((p) => p.role === role).map((p, i) => ({ p, i })).sort((x, y) => {
    const d = sort === "% Selected By" ? (y.p.selPercent ?? -1) - (x.p.selPercent ?? -1) : sort === "Points" ? (y.p.pastPoints ?? -1) - (x.p.pastPoints ?? -1) : (y.p.credits ?? 0) - (x.p.credits ?? 0);
    return d || x.i - y.i;
  }).map((x) => x.p);
  const venue = referenceVenue([match.a.code, match.b.code], match.start ?? 0);
  const lineup = (team: Match["a"]) => {
    const own = pool.filter((p) => p.side === team.name);
    const played = own.some((p) => p.playedLast) ? own.filter((p) => p.playedLast) : own;
    return played.map((p, i) => ({ p, i })).sort((x, y) => (x.p.battingOrder ?? 99) - (y.p.battingOrder ?? 99) || x.i - y.i).map((x) => x.p);
  };
  return <div className="tb min-h-screen touch-pan-y" onTouchStart={swipe.onTouchStart} onTouchEnd={swipe.onTouchEnd}>
    <div className="tb-sticky">{bar}
    <section className="tb-head">
      <div className="tb-count"><Flag code={match.a.flag} size={24} img={match.a.img} team={match.a.name} /><span>{match.a.code}</span><b>{countA}</b><b>{countB}</b><span>{match.b.code}</span><Flag code={match.b.flag} size={24} img={match.b.img} team={match.b.name} /></div>
      <div className="tb-progress"><span>{selected.length}/11</span><div>{Array.from({ length: 11 }, (_, i) => <i key={i} data-on={i < selected.length} />)}</div><button type="button" aria-label="Clear team" onClick={() => setSelected([])}><X strokeWidth={2.4} /></button></div>
    </section>
    <div className="tb-stats">{venue?.pitch && <p className="tb-venue">Pitch: <b>{venue.pitch}</b><i />Good For: <b>{venue.goodFor}</b><i />Avg Score: <b>{venueAvg(venue)}</b></p>}<span>STATS<ChevronRight strokeWidth={1.8} /></span></div>
    <nav className="tb-tabs">{["Past Lineup", ...ROLES.map((r) => r.key)].map((r) => <button type="button" key={r} aria-selected={role === r} onClick={() => setRole(r)}>{r}</button>)}</nav></div>
    {!pool.length && <p role="status" className="tb-empty">Player squad is not available yet.</p>}
    {role === "Past Lineup" ? pool.length > 0 && <>
      <div className="tb-pl-head"><span><Flag code={match.a.flag} size={18} img={match.a.img} team={match.a.name} /><b>{match.a.code}</b></span><span className="tb-dd">Points<ChevronDown strokeWidth={0} /></span><span><b>{match.b.code}</b><Flag code={match.b.flag} size={18} img={match.b.img} team={match.b.name} /></span></div>
      <div className="tb-pl-cols"><span>% Sel By</span><span>Points</span><span>% Sel By</span><span>Points</span></div>
      {pool.some(p => p.playedLast) && <div className="tb-played"><span>Played last match</span></div>}
      <div className="tb-pl">{[match.a, match.b].map((t) => <div key={t.code}>{lineup(t).map((p) => <div key={p.id} className="tb-pl-row" data-sel={isSel(p)} role="button" tabIndex={0} onClick={() => toggle(p)}>
        {p.battingOrder && <span className="tb-pl-no">{p.battingOrder}</span>}<span className="tb-pl-role">{p.role}</span>
        <div className="tb-pl-art"><PlayerPortrait player={p} /></div>
        <b className="tb-pl-name">{nm(p)}<Kind p={p} /></b><span className="tb-pl-pct">{pct(p.selPercent)}</span>
        <button type="button" className="tb-pl-add" aria-label={`Select ${p.name}`} onClick={(e) => { e.stopPropagation(); toggle(p); }}>{isSel(p) ? <MinusCircle strokeWidth={1.6} /> : <PlusCircle strokeWidth={1.6} />}</button>
        <span className="tb-pl-pts">{p.pastPoints ?? "—"}</span>
      </div>)}</div>)}</div>
    </> : <>
      <Chips items={["Credits", "% Selected By", "Points", "Runs"]} active={sort} onPick={setSort} />
      <div className="tb-cols"><span>% Sel By</span><span>Points</span><span>Credits</span></div>
      {pool.length > 0 && !list.length && <p role="status" className="tb-empty">{role} players are not confirmed by the data source yet.</p>}
      {list.map((p) => <div key={p.id} className="tb-row" data-sel={isSel(p)} role="button" tabIndex={0} onClick={() => toggle(p)}>
        <Info className="tb-info" strokeWidth={1.3} />
        <div className="tb-art"><PlayerPortrait player={p} /></div>
        <span className="tb-tag" data-b={p.side !== match.a.name}>{sideCode(p)}</span>
        <b className="tb-name">{nm(p)}<Kind p={p} /></b>
        <span className="tb-pct">{pct(p.selPercent)}</span>
        {p.playedLast && <span className="tb-last">Played last match</span>}
        <span className="tb-pts2">{p.pastPoints ?? "—"}</span><b className="tb-cr">{p.credits ?? "—"}</b>
        <button type="button" className="tb-add" aria-label={`Select ${p.name}`} onClick={(e) => { e.stopPropagation(); toggle(p); }}>{isSel(p) ? <MinusCircle strokeWidth={1.5} /> : <PlusCircle strokeWidth={1.5} />}</button>
      </div>)}
      {role === "BOWL" && list.length > 0 && <Legend />}
    </>}
    <div className="tb-float"><button type="button" className="tb-prev" onClick={onPreview}><Eye strokeWidth={2.2} />PREVIEW</button><button type="button" className="tb-go" data-off={!canNext} onClick={next}>NEXT</button></div>
  </div>;
}

function Chips({ items, active, onPick }: { items: string[]; active: string; onPick: (s: string) => void }) {
  return <div className="tb-chips"><div>{items.map((c) => <button type="button" key={c} aria-pressed={active === c} onClick={() => onPick(c)}>{c}{active === c && <ArrowDown strokeWidth={1.6} />}</button>)}</div><ChevronRight className="tb-chips-more" strokeWidth={1.5} /></div>;
}
function Legend() {
  return <div className="tb-legend"><span><SpinIcon />Spinner</span><span><PaceIcon />Pacer</span><Info strokeWidth={1.3} /></div>;
}

function BattingSheet({ match, selected, captain, vice, onPreview, onSave, busy, close, pickC, pickVC }: Props & { close: () => void; pickC: (id: string) => void; pickVC: (id: string) => void; sideCode: (p: SelectionPlayer) => string }) {
  const side = (t: Match["a"]) => selected.filter((p) => p.side === t.name).map((p, i) => ({ p, i })).sort((x, y) => (x.p.battingOrder ?? 99) - (y.p.battingOrder ?? 99) || x.i - y.i).map((x) => x.p);
  const a = side(match.a), b = side(match.b);
  return <div className="tb-sheet" role="dialog" aria-label="Past Batting Order">
    <header><button type="button" aria-label="Close" onClick={close}><X strokeWidth={1.6} /></button><h2>Past Batting Order</h2></header>
    <div className="tb-sheet-teams"><span><Flag code={match.a.flag} size={24} img={match.a.img} team={match.a.name} /><b>{match.a.code}</b><em>({a.length})</em></span><TimeLeft m={match} className="tb-sheet-time" /><span><em>({b.length})</em><b>{match.b.code}</b><Flag code={match.b.flag} size={24} img={match.b.img} team={match.b.name} /></span></div>
    <div className="tb-played is-sheet"><span>Played last match</span></div>
    <div className="tb-bo">{[a, b].map((col, k) => <div key={k}>{col.map((p) => <div key={p.id} className="tb-bo-card">
      <div className="tb-bo-top">{p.battingOrder && <span className="tb-pl-no">{p.battingOrder}</span>}<span className="tb-pl-role">{p.role}</span><div className="tb-bo-art"><PlayerPortrait player={p} /></div><b>{nm(p)}<Kind p={p} /></b><em>{p.pastPoints ?? 0} pts</em></div>
      <div className="tb-bo-cv"><button type="button" className="tb-cv" aria-pressed={captain === p.id} onClick={() => pickC(p.id)}>C</button><span>{pct(p.captainPercent)}</span><button type="button" className="tb-cv" aria-pressed={vice === p.id} onClick={() => pickVC(p.id)}>VC</button><span>{pct(p.vicePercent)}</span></div>
    </div>)}</div>)}</div>
    <div className="tb-float"><button type="button" className="tb-prev" onClick={onPreview}><Eye strokeWidth={2.2} />PREVIEW</button><button type="button" className="tb-go" disabled={!captain || !vice || busy} onClick={onSave}>SAVE</button></div>
  </div>;
}
