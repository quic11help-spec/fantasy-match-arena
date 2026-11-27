import { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import { LineupShirt } from "@/components/come/sport-icons";

import { Link } from "@tanstack/react-router";
import { Flag, flagFor, type FlagCode } from "./Flag";
import { useMega } from "@/lib/mega";
import { matchDestination } from "@/lib/match-destination";
import cricketArtwork from "@/assets/match-cricket.svg.asset.json";
import megaArtwork from "@/assets/match-mega-original.svg.asset.json";
import megaStarArtwork from "@/assets/match-mega-star.svg.asset.json";
import bellArtwork from "@/assets/match-bell-add.svg.asset.json";

export type Match = {
  id: string;
  /** Saved contest lookup identity, independent of the display card ID/date. */
  matchKey?: string;
  providerId?: string;
  /** Owner screenshot presentation, independent of payout/provider configuration. */
  referenceCard?: boolean;
  /** Far-off fixture: shown faded like the real app (not yet highlighted). */
  dim?: boolean;
  format: string;
  league: string;
  a: { code: string; name: string; flag: FlagCode; img?: string | undefined };
  b: { code: string; name: string; flag: FlagCode; img?: string | undefined };
  day: string;
  time: string;
  /** Start time (ms). Enables the red countdown when the match is close. */
  start?: number;
  /** When the match finished (ms); completed lists order by this, newest finish first. */
  finishedAt?: number | undefined;
  prize?: string | undefined;
  footer?: string;
  won?: string | undefined;
  /** Live/final score per team, e.g. "221/7 (20)". */
  score?: { a?: string | undefined; b?: string | undefined } | undefined;
  /** Live status line, e.g. "Zimbabwe need 197 runs". */
  status?: string | undefined;
  /** Playing line-up announced (from the cricket service). */
  lineup?: boolean | undefined;
  delayed?: boolean | undefined;
};

function BatCircle() {
  return (
    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-paper-seg">
      <span
        className="match-cricket-art"
        style={{ maskImage: `url(${cricketArtwork.url})` }}
        aria-hidden
      />
    </span>
  );
}

/** Green rupee note beside a won amount, traced from the original app at 55×36 screen pixels. */
function MoneyNote() {
  return (
    <svg viewBox="0 0 55 36" className="match-money-icon" aria-hidden>
      <defs>
        <clipPath id="match-note-clip">
          <path d="M9 4h37l4 4v20l-4 4H9l-4-4V8z" />
        </clipPath>
      </defs>
      <rect width="55" height="36" rx="3" className="match-note-edge" />
      <path d="M9 4h37l4 4v20l-4 4H9l-4-4V8z" className="match-note-inner" />
      <g clipPath="url(#match-note-clip)" className="match-note-hole">
        <ellipse cx="5" cy="18" rx="9" ry="11" />
        <ellipse cx="50" cy="18" rx="8.5" ry="11" />
      </g>
      <text
        x="27.5"
        y="30"
        textAnchor="middle"
        fontSize="28"
        fontWeight="900"
        className="match-note-rupee"
      >
        ₹
      </text>
    </svg>
  );
}

/** Mega badge as in the app: gold outlined hexagon with an "M". */
function MegaBadge({ size = 22 }: { size?: number }) {
  return (
    <img
      src={megaArtwork.url}
      width={size}
      height={size}
      alt="Mega"
      className="match-mega-art shrink-0"
    />
  );
}
function MegaAmount({ prize }: { prize: string }) {
  return (
    <span className="match-mega-prize">
      <MegaBadge size={21} />
      <span className="match-mega-value">
        {prize}
        <span className="match-mega-star match-source-mask" style={{ maskImage: `url(${megaStarArtwork.url})` }} aria-hidden />
      </span>
    </span>
  );
}

/** Provider names like "A vs B, 5th Match, Womens Big Bash League 2026" become the series label "WBBL, 2026". */
/** Hides internal "Private test" tags so saved test matches read like normal API matches. */
export function cleanLeague(league = "") {
  return league
    .replace(/\s*[·,]?\s*(private\s*test|testing|demo)\b/gi, "")
    .replace(/\s*·\s*$/, "")
    .trim();
}

export function shortLeague(league = "") {
  league = cleanLeague(league);
  const parts = league.split(",").map((x) => x.trim());
  const series =
    / vs /i.test(parts[0] ?? "") && parts.length > 2
      ? parts.slice(2).join(", ")
      : / vs /i.test(league)
        ? (parts.at(-1) ?? league)
        : league;
  return series
    .replace(/^Wom[ae]n'?s Big Bash League\s*(\d{4})$/i, "WBBL, $1")
    .replace(/^([^,]*\D)\s(\d{4})$/, "$1, $2")
    .replace(/,+/g, ",");
}

export function MatchCard({ m, hideMega = false }: { m: Match; hideMega?: boolean }) {
  if (matchDestination(m) === "/live")
    return (
      <Link
        to="/live"
        search={{ m: JSON.stringify(m) }}
        preload="intent"
        className="block active:opacity-80"
      >
        <Card m={m} />
      </Link>
    );
  if (matchDestination(m) === "/completed")
    return (
      <Link
        to="/completed"
        search={{ m: JSON.stringify(m), tab: "contests" }}
        preload="intent"
        className="block active:opacity-80"
      >
        <Card m={m} />
      </Link>
    );
  return (
    <Link
      to="/match"
      search={{ m: JSON.stringify(m) }}
      preload="intent"
      className="block active:opacity-80"
    >
      <Card m={m} hideMega={hideMega} />
    </Link>
  );
}

function Card({ m: raw, hideMega = false }: { m: Match; hideMega?: boolean }) {
  const mega = useMega(raw);
  const prize = hideMega
    ? undefined
    : raw.referenceCard
      ? raw.prize
      : raw.footer
        ? raw.prize || mega
        : mega;
  const m = {
    ...raw,
    prize,
    referenceCard: raw.referenceCard || (!raw.footer && raw.time !== "Live"),
  };
  return (
    <article
      className={`match-list-card rounded-xl border border-paper-line bg-paper p-3 font-roboto shadow-[0_1px_2px_oklch(0_0_0/0.04)] ${m.referenceCard ? "upcoming-reference-card" : ""} ${m.won ? "match-list-card-won" : ""} ${m.dim ? "opacity-50" : ""} ${m.lineup && !m.footer ? "match-lineup-card" : ""}`}
    >
      <div className="flex items-center gap-2 text-[15px] text-ink-body">
        <BatCircle />
        <span className="truncate">
          {m.format} · {shortLeague(m.league)}
        </span>
        {m.referenceCard && !(m.lineup && !m.footer) && (
          <ChevronRight className="h-4 w-4 shrink-0" />
        )}
        {(!m.footer || m.lineup) &&
          (m.lineup ? (
            <span className="lineups-out-pill ml-auto flex shrink-0 items-center gap-1.5">
              <LineupShirt className="h-5 w-5" />
              Lineups Out
            </span>
          ) : (
            <LineupShirt className="ml-auto h-5 w-5 shrink-0 text-ink-grey" />
          ))}
      </div>
      <div className="match-list-sides mt-3 flex items-center rounded-[10px] bg-paper-box px-3 py-3">
        <div className="min-w-0 flex-1 space-y-2.5 border-r border-paper-line pr-2">
          {(
            [
              [m.a, m.score?.a],
              [m.b, m.score?.b],
            ] as const
          ).map(([t, s]) => (
            <div key={t.code} className="flex items-center gap-2 text-[15px]">
              <Flag
                code={flagFor(t.name) !== "TEAM" ? flagFor(t.name) : t.flag}
                img={t.img}
                team={t.name}
                size={26}
              />
              <span className="match-list-code shrink-0 whitespace-nowrap font-bold text-ink">
                {t.code}
              </span>
              {s && !m.footer ? (
                <span className="ml-auto whitespace-nowrap font-bold tabular-nums text-ink">
                  {s}
                </span>
              ) : (
                <span className="truncate text-ink-body">{t.name}</span>
              )}
            </div>
          ))}
        </div>
        <div className={`w-[96px] ${m.footer ? "text-right" : "text-center"}`}>
          {m.time === "Live" ? (
            <div className="flex items-center justify-center gap-1.5 text-[15px] font-bold text-brand-red">
              <span className="h-2 w-2 animate-pulse rounded-full bg-brand-red" />
              LIVE
            </div>
          ) : (
            <>
              <Countdown m={m} />
              <div className="match-list-time text-[13px] text-ink-body">
                {m.footer && m.time === "Completed" && m.start
                  ? new Date(m.start)
                      .toLocaleTimeString("en-IN", {
                        timeZone: "Asia/Kolkata",
                        hour: "numeric",
                        minute: "2-digit",
                        hour12: true,
                      })
                      .toUpperCase()
                  : m.time}
              </div>
            </>
          )}
        </div>
      </div>
      {m.status && !m.footer && (
        <div className="mt-2 truncate px-1 text-[13px] font-medium text-brand-red">{m.status}</div>
      )}
      {m.footer && /Team/.test(m.footer) && !m.won ? (
        <div className="match-list-winning mt-2.5 flex flex-wrap items-center gap-2 px-1">
          <span className="text-[15px] text-ink-body">{m.footer}</span>
          {m.time === "Live" && m.prize && m.prize !== "soon" && (
            <span className="ml-auto flex items-center">
              <MegaAmount prize={m.prize} />
            </span>
          )}
        </div>
      ) : m.footer && m.won ? (
        <div className="match-list-winning mt-2.5 flex items-center px-1">
          <span className="text-[15px] text-ink-body">{m.footer}</span>
          <span className="match-won-amount ml-auto flex items-center">
            <MoneyNote />
            {m.won}
          </span>
        </div>
      ) : !m.footer ? (
        <div
          className={`match-list-prize-row mt-2.5 flex items-center px-1 ${m.prize && m.prize !== "soon" ? "has-prize" : ""}`}
        >
          <>
            {m.prize && m.prize !== "soon" && <MegaAmount prize={m.prize} />}
            {!m.referenceCard && (!m.prize || m.prize === "soon") && (
              <span className="text-[14px] font-medium text-ink-grey">Coming soon</span>
            )}
            {(m.referenceCard || (m.prize && m.prize !== "soon")) && (
              <span className="match-source-bell match-source-mask ml-auto h-5 w-5 text-ink-body" style={{ maskImage: `url(${bellArtwork.url})` }} aria-hidden />
            )}
          </>
        </div>
      ) : null}
    </article>
  );
}

const TIMER_MS = 9 * 3600_000;
/** `explore` = original Explore fantasy card: 12px countdown/day over an 11px start time (÷0.88 zoom). */
export function Countdown({ m, dark, explore }: { m: Match; dark?: boolean; explore?: boolean }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const left = m.start && now ? m.start - now : 0;
  const running = m.time !== "Completed" && left > 0 && left < TIMER_MS;
  if (explore) {
    const h = Math.floor(left / 3600_000), mi = Math.floor((left % 3600_000) / 60_000), se = Math.floor((left % 60_000) / 1000);
    return (
      <div className="text-right">
        <div className={`text-[13.64px] font-medium leading-[13.64px] ${running ? "text-brand-red" : "text-night-text"}`}>{running ? (h > 0 ? `${h}h : ${mi}m` : `${mi}m : ${se}s`) : m.day}</div>
        {m.time && m.time !== "Live" && m.time !== "Completed" && <div className="mt-[8px] text-[12.5px] font-medium leading-[17px] text-night-tertiary">{m.time}</div>}
      </div>
    );
  }
  if (running) {
    const h = Math.floor(left / 3600_000),
      mi = Math.floor((left % 3600_000) / 60_000),
      se = Math.floor((left % 60_000) / 1000);
    return (
      <div className="match-countdown text-[16px] font-bold text-brand-red">
        {h > 0 ? `${h}h : ${mi}m` : `${mi}m : ${se}s`}
      </div>
    );
  }
  return (
    <div className={`text-[15px] font-bold ${dark ? "text-night-text" : "text-ink"}`}>{m.day}</div>
  );
}
