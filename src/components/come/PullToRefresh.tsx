import { useEffect, useState } from "react";
import { RotateCw } from "lucide-react";

/** Installed app (home-screen) has no browser pull-to-refresh, so add one: pull down at the top → reload. */
export function PullToRefresh() {
  const [pull, setPull] = useState(0);
  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches || window.matchMedia("(display-mode: fullscreen)").matches || (navigator as { standalone?: boolean }).standalone === true;
    if (!standalone) return;
    const onHome = () => window.location.pathname === "/home";
    let startY = -1, dist = 0;
    const atTop = () => (document.scrollingElement?.scrollTop ?? window.scrollY) <= 0;
    const start = (e: TouchEvent) => { startY = !onHome() && atTop() && e.touches.length === 1 ? e.touches[0]!.clientY : -1; dist = 0; };
    const move = (e: TouchEvent) => {
      if (startY < 0) return;
      dist = Math.max(0, e.touches[0]!.clientY - startY);
      if (dist > 0 && !atTop()) { startY = -1; dist = 0; }
      setPull(Math.min(dist, 120));
    };
    const end = () => { if (startY >= 0 && dist > 90) { setPull(120); window.location.reload(); return; } startY = -1; dist = 0; setPull(0); };
    window.addEventListener("touchstart", start, { passive: true });
    window.addEventListener("touchmove", move, { passive: true });
    window.addEventListener("touchend", end);
    window.addEventListener("touchcancel", end);
    return () => { window.removeEventListener("touchstart", start); window.removeEventListener("touchmove", move); window.removeEventListener("touchend", end); window.removeEventListener("touchcancel", end); };
  }, []);
  if (pull < 10) return null;
  return <div aria-hidden className="pointer-events-none fixed left-1/2 top-2 z-[100] grid h-9 w-9 -translate-x-1/2 place-items-center rounded-full bg-paper shadow-md" style={{ transform: `translate(-50%, ${pull / 2}px)`, opacity: Math.min(1, pull / 90) }}>
    <RotateCw className={`h-5 w-5 text-brand-red ${pull >= 120 ? "animate-spin" : ""}`} style={{ transform: `rotate(${pull * 3}deg)` }} />
  </div>;
}
