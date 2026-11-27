const KEY = "come-module-recovery";
const WINDOW_MS = 60_000;

export function isModuleLoadError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return /Failed to fetch dynamically imported module|Importing a module script failed|Failed to load module script|Loading chunk .+ failed|reading 'component'/i.test(message);
}

// A new document clears the browser's rejected import cache. Never reload in a loop.
export function recoverModuleLoad(error: unknown): boolean {
  if (typeof window === "undefined" || !isModuleLoadError(error) || !navigator.onLine) return false;
  try {
    const now = Date.now();
    const last = Number(window.sessionStorage.getItem(KEY));
    if (last > 0 && now - last < WINDOW_MS) return false;
    window.sessionStorage.setItem(KEY, String(now));
    window.location.reload();
    return true;
  } catch {
    return false;
  }
}