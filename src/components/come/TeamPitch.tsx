import { useEffect, useState } from "react";
import { teamCredits } from "@/lib/team-credits";
import { cutout } from "@/lib/photo-cutout";
import { X, Share2, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Flag } from "./Flag";
import type { Match } from "./MatchCard";
import pitch from "@/assets/pitch-grass.webp.asset.json";
import trophy from "@/assets/pitch-trophy.png.asset.json";
import groundLines from "@/assets/upcoming-ground-lines.webp.asset.json";
import doneLines from "@/assets/cricket-team-preview-layout-bg.png.asset.json";
import doneLogo from "@/assets/team-preview-logo.png.asset.json";
import donePoster from "@/assets/team-preview-poster-bg.jpg.asset.json";
import dreamShield from "@/assets/dream-team-shield.png.asset.json";
import female from "@/assets/player-silhouette.png.asset.json";
import male from "@/assets/player-male.png.asset.json";
import { referencePhoto, referenceShort } from "@/lib/reference-squad";
import { portraitCandidates, isSavedPlayerPhoto, usesWomenPortrait } from "@/lib/player-presentation";
import { playerPortrait } from "@/lib/player-portraits";
import { teamDisplayTotal } from "@/lib/team-display-total";
import { contribution, shortName, ROLES, type ContestEntry, type PlayerScore, type ContestPlayer } from "@/lib/contest-model";
export function PlayerPortrait({ player, women = false }: { player: ContestPlayer; women?: boolean }) {
  const [failed, setFailed] = useState<string[]>([]);
  const fallback = usesWomenPortrait(player.side, women) ? female.url : male.url;
  const portrait = playerPortrait(player.name, player.id);
  const reference = referencePhoto(player.name);
  const src = portraitCandidates(player.image, portrait, reference, fallback).find((url) => !failed.includes(url)) ?? fallback;
  const [clean, setClean] = useState<{ from: string; url: string | null } | null>(null);
  useEffect(() => {
    if (src === fallback) return;
    let live = true;
    cutout(src, isSavedPlayerPhoto(src) || src === portrait || src === reference).then((url) => { if (live) setClean({ from: src, url }); });
    return () => { live = false; };
  }, [src, fallback, portrait, reference]);
  const fail = () => setFailed((urls) => urls.includes(src) ? urls : [...urls, src]);
  if (src === fallback) return <img src={src} alt="" onError={fail} />;
  if (!clean || clean.from !== src) return <img src={src} alt="" onError={fail} />;
  if (!clean.url) return <img src={src} alt="" onError={fail} />;
  return <img src={clean.url} alt="" onError={fail} />;
}
const fmt = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: 1 });
export function TeamPitch({ entry, scores, displayPoints, completed = false, upcoming = false, women = false, dreamIds = [], own = true, sideCodes = {}, matchSides, onClose }: { entry: ContestEntry; scores: PlayerScore[]; displayPoints?: Record<string, number> | undefined; completed?: boolean; upcoming?: boolean; women?: boolean; dreamIds?: string[]; own?: boolean; sideCodes?: Record<string, string>; matchSides?: [Match["a"], Match["b"]]; onClose: () => void }) {
  const [selected, setSelected] = useState<ContestPlayer | null>(null);
  const [showCr, setShowCr] = useState(false);
  const cr = showCr ? teamCredits(entry.players, scores, entry.id) : {};
  const crLeft = showCr ? 100 - entry.players.reduce((sum, p) => sum + (cr[p.id] ?? 0), 0) : 0;
  const ptsToggle = (extra: string) => <Button variant="ghost" aria-label={showCr ? "Show points" : "Show credits"} onClick={() => setShowCr((v) => !v)} className={`result-points-icon h-auto p-0 hover:bg-transparent hover:text-night-text ${extra}`}>{showCr ? "CR" : "PTS"}</Button>;
  const displayed = (p: ContestPlayer) => {
    const effective = displayPoints?.[p.id];
    if (effective === undefined) return contribution(entry, p, scores);
    const multiplier = p.id === entry.captain ? 2 : p.id === entry.viceCaptain ? 1.5 : 1;
    return { base: effective / multiplier, multiplier, effective };
  };
  const values = entry.players.map(displayed);
  const total = teamDisplayTotal(values);
  const sides = matchSides ? matchSides.map((side) => side.name) : [...new Set(entry.players.flatMap((p) => p.side ? [p.side] : []))];
  const credits = entry.players.every((p) => p.credits !== undefined) ? 100 - entry.players.reduce((sum, p) => sum + (p.credits ?? 0), 0) : null;
  const detail = selected ? displayed(selected) : null;
  const isDone = !upcoming && !!completed && !entry.id.startsWith("owner-indnz-");
  const crHead = showCr && !upcoming;
  return <section className={`team-pitch ${upcoming ? "upcoming" : completed && !entry.id.startsWith("owner-indnz-") ? "is-live is-done" : "is-live"}${crHead ? " is-cr" : ""} relative isolate overflow-clip text-night-text`} style={isDone ? { ["--done-poster" as string]: `url(${donePoster.url})` } : undefined}>
    {!upcoming && <>
      <img src={pitch.url} alt="" className="pitch-bg" />
      {!isDone && <><img src={trophy.url} alt="" className="pitch-trophy left-[19px]" />
      <img src={trophy.url} alt="" className="pitch-trophy right-[19px]" /></>}
    </>}
    <header className={`pitch-title ${upcoming ? "bg-sheet" : ""}`}>
      <Button variant="ghost" size="icon" aria-label="Close team" onClick={onClose} className="text-night-text hover:bg-transparent hover:text-night-text"><X className="!h-6 !w-6" strokeWidth={1.6} /></Button>
      <div className="min-w-0 flex-1 pl-2">
        <p className="pitch-user"><span className="truncate">{entry.user}{entry.code ? ` (${entry.code})` : ""}</span>{entry.team && !upcoming && !crHead && <span className="pitch-team-badge">{entry.team}</span>}</p>
        {!upcoming && !crHead && (showCr ? <p className="pitch-total tabular-nums">{fmt(crLeft)}<small>Credits Left</small></p> : <p className="pitch-total tabular-nums">{total !== null ? fmt(total) : "—"}<small>Pts</small></p>)}
      </div>
      {!upcoming && <>{own && <Button variant="ghost" size="icon" aria-label="Share team" className="mt-3 h-8 w-8 text-night-text hover:bg-transparent hover:text-night-text" onClick={async () => { try { if (navigator.share) await navigator.share({ title: `${entry.user} ${entry.team}`, url: location.href }); else await navigator.clipboard?.writeText(location.href); } catch { /* dismissed */ } }}><Share2 className="!h-5 !w-5" strokeWidth={1.6} /></Button>}{!completed && <Button variant="ghost" size="icon" aria-label="Refresh points" className="pitch-refresh mt-3 h-8 w-8 text-night-text hover:bg-transparent hover:text-night-text" onClick={() => location.reload()}><RotateCw className="!h-5 !w-5" strokeWidth={1.6} /></Button>}{ptsToggle(crHead ? "!ml-auto !mt-0" : "!ml-3 !mt-[17px]")}</>}
    </header>
    {crHead && <div className="pitch-summary"><div className="pitch-summary-stat"><p>Players</p><b>{entry.players.length}<span> / 11</span></b></div><div className="pitch-summary-match">{matchSides?.[0] && <div className="pitch-summary-side"><Flag code={matchSides[0].flag} size={26} img={matchSides[0].img} team={matchSides[0].name} /><span className="light">{sideCodes[matchSides[0].name] ?? matchSides[0].code}</span></div>}<div className="pitch-summary-count"><b>{sides.map((s) => entry.players.filter((p) => p.side === s).length).join(" : ")}</b><p>{completed ? "Completed" : "Live"}</p></div>{matchSides?.[1] && <div className="pitch-summary-side"><Flag code={matchSides[1].flag} size={26} img={matchSides[1].img} team={matchSides[1].name} /><span className="dark">{sideCodes[matchSides[1].name] ?? matchSides[1].code}</span></div>}</div><div className="pitch-summary-stat is-credits"><p>Credits Left</p><b>{fmt(crLeft)}</b></div></div>}
    {upcoming && <div className="pitch-summary"><div className="pitch-summary-stat"><p>Players</p><b>{entry.players.length}<span> / 11</span></b></div><div className="pitch-summary-match">{matchSides?.[0] && <div className="pitch-summary-side"><Flag code={matchSides[0].flag} size={26} img={matchSides[0].img} team={matchSides[0].name} /><span className="light">{matchSides[0].code}</span></div>}<div className="pitch-summary-count"><b>{sides.map((s) => entry.players.filter((p) => p.side === s).length).join(" : ")}</b><p>Upcoming</p></div>{matchSides?.[1] && <div className="pitch-summary-side"><Flag code={matchSides[1].flag} size={26} img={matchSides[1].img} team={matchSides[1].name} /><span className="dark">{matchSides[1].code}</span></div>}</div><div className="pitch-summary-stat is-credits">{credits !== null && <><p>Credits Left</p><b>{credits}</b></>}</div></div>}
    <div className="pitch-roles" style={!upcoming ? { ["--ground-lines" as string]: `url(${groundLines.url})`, ["--done-lines" as string]: `url(${doneLines.url})`, ["--done-logo" as string]: `url(${doneLogo.url})` } : undefined}>{upcoming && <div className="pitch-ground" aria-hidden="true"><div className="pitch-ground-sky" /><img src={groundLines.url} alt="" className="pitch-ground-lines" /><div className="pitch-ground-rest" /></div>}{[...ROLES, ...(entry.players.some((p) => !p.role) ? [{ key: undefined, label: "ROLE PENDING" }] : [])].map(({ key, label }) => {
      const players = entry.players.filter((p) => p.role === key);
      if (!players.length) return null;
      return <div className={`pitch-role is-${key ?? "pending"}${players.length === 1 ? " is-one" : ""}`} key={label}><h2>{label}</h2><div className={`pitch-player-grid${players.length === 6 ? " is-six" : players.length === 7 ? " is-seven" : ""}`}>{players.map((player) => {
        const c = entry.captain === player.id, vc = entry.viceCaptain === player.id;
        const v = displayed(player);
        return <Button variant="ghost" key={player.id} onClick={() => setSelected(player)} aria-label={`View ${player.name} points`} className="pitch-player hover:text-night-text">
          <span className="pitch-portrait">
            {(c || vc) && <span className={`pitch-badge ${c ? "c" : "vc"}`}>{c ? "C" : "VC"}</span>}
            <PlayerPortrait player={player} women={women} />
            {completed && !showCr && dreamIds.includes(player.id) && <img className="pitch-dt" src={dreamShield.url} alt="DT" title="In Dream Team" />}
          </span>
          <span className="pitch-name-wrap">{!upcoming && v && "benched" in v && <span className="pitch-out" aria-label="Not in lineup" />}<span className={`pitch-player-name truncate ${player.side && player.side === sides[0] ? "light" : "dark"}`}>{referenceShort(player.name) ?? shortName(player.name)}</span></span>
          <span className="pitch-player-value tabular-nums">{showCr ? `${cr[player.id]} Cr` : upcoming ? (player.credits !== undefined ? `${player.credits} Cr` : "") : `${v ? fmt(v.effective) : "—"} Pts`}</span>
        </Button>;
      })}</div></div>;
    })}</div>
    {!upcoming && <footer className="pitch-footer"><span className="flex gap-5">{sides.map((s, i) => <span key={s} className="flex items-center gap-1.5"><span className={`h-1.5 w-1.5 rounded-full ${i ? "bg-pitch-chip-dark" : "bg-pitch-chip-light"}`} />{Object.entries(sideCodes).find(([n]) => n.toLowerCase() === s.toLowerCase() || s.toLowerCase().startsWith(n.toLowerCase()))?.[1] ?? s}</span>)}</span>{completed && !showCr && dreamIds.length > 0 && <span className="pitch-dt-legend">In Dream Team<img className="pitch-dt" src={dreamShield.url} alt="DT" /></span>}</footer>}
    {selected && <div className="fixed inset-0 z-50 flex items-center justify-center bg-night/70 p-6" onClick={() => setSelected(null)}><div role="dialog" aria-label="Player points" className="w-full max-w-[340px] rounded-lg bg-paper p-5 text-ink" onClick={(e) => e.stopPropagation()}><div className="flex items-center justify-between"><h2 className="font-bold">{selected.name}</h2><Button variant="ghost" size="icon" aria-label="Close player points" onClick={() => setSelected(null)}><X /></Button></div><p className="mt-3">{selected.role ?? "Role unavailable"} · {selected.side ?? "Side unavailable"}</p><p className="mt-3">Base points: {detail?.base ?? "Pending"}</p><p>Multiplier: {detail?.multiplier ?? "—"}×</p><p className="mt-2 text-[21px] font-bold text-result-green">{detail ? fmt(detail.effective) : "—"} Pts</p></div></div>}
  </section>;
}
