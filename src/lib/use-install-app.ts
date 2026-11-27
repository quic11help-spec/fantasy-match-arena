import { useCallback, useEffect, useState } from "react";

type BIPEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export type InstallPlatform = "ios" | "android" | "desktop";

/**
 * Tracks whether the app is already running like an installed app (full screen,
 * no browser bars) and whether Chrome is ready to show its install prompt.
 * Browser-only: everything runs inside useEffect so SSR stays clean.
 */
export function useInstallApp() {
  const [promptEvent, setPromptEvent] = useState<BIPEvent | null>(null);
  const [standalone, setStandalone] = useState(false);
  const [platform, setPlatform] = useState<InstallPlatform>("desktop");

  useEffect(() => {
    const mq = typeof window.matchMedia === "function" ? window.matchMedia("(display-mode: standalone)") : null;
    const isStandalone = Boolean(mq?.matches) || (navigator as unknown as { standalone?: boolean }).standalone === true;
    setStandalone(isStandalone);
    const onChange = (e: MediaQueryListEvent) => setStandalone(e.matches);
    mq?.addEventListener?.("change", onChange);

    const ua = navigator.userAgent || "";
    const iOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    setPlatform(iOS ? "ios" : /Android/.test(ua) ? "android" : "desktop");

    const onBip = (e: Event) => {
      e.preventDefault();
      setPromptEvent(e as BIPEvent);
    };
    const onInstalled = () => {
      setPromptEvent(null);
      setStandalone(true);
    };
    window.addEventListener("beforeinstallprompt", onBip);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBip);
      window.removeEventListener("appinstalled", onInstalled);
      mq?.removeEventListener?.("change", onChange);
    };
  }, []);

  /** Shows Chrome's native install dialog when available; returns what happened. */
  const install = useCallback(async (): Promise<"accepted" | "dismissed" | "unavailable"> => {
    if (!promptEvent) return "unavailable";
    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    setPromptEvent(null);
    return outcome;
  }, [promptEvent]);

  return { standalone, canInstall: promptEvent !== null, platform, install };
}
