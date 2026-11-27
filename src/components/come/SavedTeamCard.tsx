import { CopyPlus, Share2 } from "lucide-react";
import { toast } from "sonner";
import { PlayerPortrait } from "./TeamPitch";
import { ROLES, shortName, type ContestEntry } from "@/lib/contest-model";
import pitch from "@/assets/pitch-grass.webp.asset.json";

// Layout copied from the original app's Teams tab card: header with copy/share, side counts, C/VC portraits, role band.
export function SavedTeamCard({ entry, onOpen, onCopy }: { entry: ContestEntry; onOpen: () => void; onCopy?: () => void }) {
  const sides = [...new Set(entry.players.map((p) => p.side).filter(Boolean))];
  const share = (e: React.MouseEvent) => {
    e.stopPropagation();
    const names = entry.players.map((p) => shortName(p.name) + (p.id === entry.captain ? " (C)" : p.id === entry.viceCaptain ? " (VC)" : "")).join(", ");
    const text = `My team ${entry.team}: ${names}`;
    if (navigator.share) void navigator.share({ text }).catch(() => {});
    else void navigator.clipboard?.writeText(text).then(() => toast.success("Team copied to share"));
  };
  return (
    <div role="button" tabIndex={0} onClick={onOpen} onKeyDown={(e) => { if (e.key === "Enter") onOpen(); }} className="saved-team-card relative isolate block w-full cursor-pointer overflow-hidden rounded-lg border-[5px] border-paper text-night-text shadow-[var(--reference-shadow)]">
      <img src={pitch.url} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
      <div className="flex items-center bg-pitch-shade px-3 py-2.5 text-left text-[14px] font-bold">
        <span className="min-w-0 flex-1 truncate">{entry.user}{entry.code ? ` (${entry.code})` : ""} ({entry.team})</span>
        {onCopy && <button type="button" aria-label="Copy team" onClick={(e) => { e.stopPropagation(); onCopy(); }} className="ml-4"><CopyPlus className="h-5 w-5" strokeWidth={1.6} /></button>}
        <button type="button" aria-label="Share team" onClick={share} className="ml-4"><Share2 className="h-5 w-5" strokeWidth={1.6} /></button>
      </div>
      <div className="flex items-center justify-between px-3 py-3">
        <div className="flex gap-3 text-left">
          {sides.map((s) => (
            <div key={s}><span className="text-[12px] font-semibold">{s?.slice(0, 3).toUpperCase()}</span><b className="block text-[24px]">{entry.players.filter((p) => p.side === s).length}</b></div>
          ))}
        </div>
        <div className="flex gap-2">
          {[entry.captain, entry.viceCaptain].map((id, i) => {
            const p = entry.players.find((p) => p.id === id);
            return p ? (
              <div key={id} className="relative w-20 text-center">
                <span className="absolute left-1 top-0 flex h-5 min-w-5 items-center justify-center rounded-full border border-night-text bg-paper px-0.5 text-[10px] font-bold text-ink">{i ? "VC" : "C"}</span>
                <div className="mx-auto w-12 [&_img]:h-14 [&_img]:w-12 [&_img]:object-contain"><PlayerPortrait player={p} /></div>
                <span className={`block truncate rounded-sm px-1 py-0.5 text-[11px] ${i ? "bg-pitch-chip-light text-ink" : "bg-night text-night-text"}`}>{shortName(p.name)}</span>
              </div>
            ) : null;
          })}
        </div>
      </div>
      <div className="mx-3 mb-3 grid grid-cols-4 rounded bg-pitch-shade px-3 py-2 text-[12px]">
        {ROLES.map((r, i) => (
          <span key={r.key} className={i < 2 ? "text-left" : "text-right"}>{r.key} <b className="ml-1 text-[14px]">{entry.players.filter((p) => p.role === r.key).length}</b></span>
        ))}
      </div>
    </div>
  );
}
