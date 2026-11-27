import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "@tanstack/react-router";

/** Exact game a tile opens; null when that game isn't built (never open a different one). */
export function gameFor(name: string): string | null {
  const n = name.trim().toLowerCase();
  const exact: Record<string, string> = { aviator: "aviator", limbo: "limbo", mines: "mines", mine: "mines", dice: "dice", wheel: "wheel", chicken: "chicken" };
  return exact[n] ?? null;
}

/** Display-only "playing" count that drifts a little around its base every few seconds. */
export function useLiveCount(base: number) {
  const [n, setN] = useState(base);
  useEffect(() => {
    const id = setInterval(() => {
      const spread = Math.max(3, Math.round(base * 0.03));
      setN(base + Math.round((Math.random() * 2 - 1) * spread));
    }, 3000 + Math.random() * 2500);
    return () => clearInterval(id);
  }, [base]);
  return n;
}

const fmtPlaying = (n: number, compact = false) =>
  compact ? "99k+" : n.toLocaleString("en-IN"); // original caps Fantasy at 99k+

export function LiveTitle({ t, accent = "text-brand-yellow" }: { t: string; accent?: string }) {
  return <h2 className="px-[13.6px] pb-[14.8px] pt-[20.5px] text-[17.05px] font-semibold leading-[17px] text-night-text"><i className={`not-italic font-bold ${accent}`}>{t[0]}</i>{t.slice(1)}</h2>;
}

export function LiveTile({ src, name, base, compact, asLink }: { src: string; name: string; base: number; compact?: boolean; asLink?: boolean }) {
  const n = useLiveCount(base);
  const navigate = useNavigate();
  const body = (
    <>
      <img src={src} alt={name} decoding="async" style={{ aspectRatio: "268/354" }} className="block w-full rounded-[9.1px] bg-night-surface object-cover" />
      <p className="mt-[7px] flex items-center gap-[4.5px] overflow-hidden whitespace-nowrap text-[11.36px] leading-normal text-night-tertiary">
        <span className="h-[5.7px] w-[5.7px] shrink-0 rounded-full bg-brand-green" />
        <span className="truncate"><span className="tabular-nums text-night-secondary">{fmtPlaying(n, compact)}</span> playing</span>
      </p>
    </>
  );
  return asLink ? <div className="min-w-0">{body}</div> : <button type="button" onClick={() => { const game = gameFor(name); if (!game) { toast(`${name} jald aa raha hai`); return; } void navigate(game === "aviator" || game === "limbo" ? { to: "/games/play/$game", params: { game } } : { to: "/casino/play/$game", params: { game } }); }} className="min-w-0 text-left">{body}</button>;
}

export function LoadMore() {
  const navigate = useNavigate();
  return (
    <div className="flex items-center gap-3 px-[13.6px] pt-[10px]">
      <span className="h-px flex-1 bg-night-line" />
      <button type="button" onClick={() => void navigate({ to: "/casino" })} className="flex h-[18.2px] items-center gap-1 text-[13.64px] font-medium text-night-secondary">Load More <ChevronDown className="h-[15px] w-[15px]" /></button>
      <span className="h-px flex-1 bg-night-line" />
    </div>
  );
}
