import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { Flag } from "./Flag";
import { shortLeague, type Match } from "./MatchCard";

/** Matches live right now (from the score service) on top of Home; each opens its live scoreboard. */
export function LiveStrip({ matches }: { matches: Match[] }) {
  if (!matches.length) return null;
  return (
    <section className="space-y-2 bg-night px-4 pt-4 font-roboto">
      {matches.map((m) => (
        <Link key={m.id} to="/live" search={{ m: JSON.stringify(m) }} preload="intent" className="block rounded-xl border border-night-line bg-night-tile p-3 text-night-text active:opacity-80">
          <div className="flex items-center justify-between text-[13px] text-night-sub">
            <span className="truncate">{m.format} · {shortLeague(m.league)}</span>
            <span className="flex items-center gap-1 rounded-full bg-brand-red/20 px-2 py-0.5 text-[11px] font-bold text-brand-red"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-red" />LIVE</span>
          </div>
          <div className="mt-2.5 space-y-2">
            {([[m.a, m.score?.a], [m.b, m.score?.b]] as const).map(([t, sc]) => (
              <div key={t.code} className="flex items-center gap-2.5 text-[15px] font-semibold">
                <Flag code={t.flag} team={t.code} size={24} />{t.code}<span className="ml-auto tabular-nums">{sc ?? "Yet to bat"}</span>
              </div>
            ))}
          </div>
          <div className="mt-2.5 flex items-center justify-between border-t border-night-line pt-2 text-[13px]">
            <span className="truncate text-brand-red-soft">{m.status}</span>
            <span className="flex shrink-0 items-center font-semibold">Scoreboard <ChevronRight className="h-4 w-4" /></span>
          </div>
        </Link>
      ))}
    </section>
  );
}

