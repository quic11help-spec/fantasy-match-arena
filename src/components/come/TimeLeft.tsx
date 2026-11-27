import { useEffect, useState } from "react";
import type { Match } from "./MatchCard";

/** "23m 5s left" / "14h 33m left" countdown shared by the match header and team builder. */
export function TimeLeft({ m, className = "rf-left-time" }: { m: Match; className?: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { setNow(Date.now()); const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const left = m.start && now ? m.start - now : 0;
  if (left <= 0 || left >= 86_400_000) return <p className={className}>{m.day}{m.time && m.time !== m.day ? `, ${m.time}` : ""}</p>;
  const h = Math.floor(left / 3_600_000), mi = Math.floor((left % 3_600_000) / 60_000), se = Math.floor((left % 60_000) / 1000);
  return <p className={className}>{h > 0 ? `${h}h ${mi}m left` : `${mi}m ${se}s left`}</p>;
}
