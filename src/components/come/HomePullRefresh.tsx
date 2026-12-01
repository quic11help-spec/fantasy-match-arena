import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

const TRIGGER = 70;
const MAX = 110;

/** Original app's Home pull-down band: "Pull down to refresh" ��� "Release to refresh immediately" → "Refreshing..." → "Refresh successful". Refetches data in place, no page reload. */
export function HomePullRefresh() {
  const qc = useQueryClient();
  const [pull, setPull] = useState(0);
  const [phase, setPhase] = useState<"idle" | "pull" | "loading" | "done">("idle");
  const busy = useRef(false);
  useEffect(() => {
    let startY = -1, dist = 0;
    const atTop = () => (document.scrollingElement?.scrollTop ?? window.scrollY) <= 0;
    const start = (e: TouchEvent) => { if (busy.current) return; startY = atTop() && e.touches.length === 1 ? e.touches[0]!.clientY : -1; dist = 0; };
    const move = (e: TouchEvent) => {
      if (startY < 0 || busy.current) return;
      dist = Math.max(0, e.touches[0]!.clientY - startY);
      if (dist > 0 && !atTop()) { startY = -1; dist = 0; setPull(0); setPhase("idle"); return; }
      const d = Math.min(MAX, dist * 0.55);
      setPull(d); setPhase(d > 4 ? "pull" : "idle");
    };
    const end = async () => {
      if (startY < 0 || busy.current) return;
      startY = -1;
      const d = Math.min(MAX, dist * 0.55); dist = 0;
      if (d < TRIGGER) { setPull(0); setPhase("idle"); return; }
      busy.current = true; setPull(56); setPhase("loading");
      try { await qc.refetchQueries({ type: "active" }); } catch { /* keep last data */ }
      setPhase("done");
      setTimeout(() => { setPull(0); setPhase("idle"); busy.current = false; }, 700);
    };
    window.addEventListener("touchstart", start, { passive: true });
    window.addEventListener("touchmove", move, { passive: true });
    window.addEventListener("touchend", end);
    window.addEventListener("touchcancel", end);
    return () => { window.removeEventListener("touchstart", start); window.removeEventListener("touchmove", move); window.removeEventListener("touchend", end); window.removeEventListener("touchcancel", end); };
  }, [qc]);
  const label = phase === "loading" ? "Refreshing..." : phase === "done" ? "Refresh successful" : pull >= TRIGGER ? "Release to refresh immediately" : "Pull down to refresh";
  return (
    <div aria-live="polite" className="grid place-items-center overflow-hidden bg-home-body font-roboto text-[15px] text-night-text" style={{ height: pull, transition: phase === "pull" ? "none" : "height 250ms ease" }}>
      {pull > 12 && <span>{label}</span>}
    </div>
  );
}
