/** Keep a category selected when opening one of its child pages. */
export function isCategoryActive(path: string, destination: string): boolean {
  if (path === "/games/play/aviator" || path === "/games/play/limbo") return destination === "/casino";
  return path === destination || path.startsWith(`${destination}/`) ||
    (destination === "/home" && path === "/my-matches");
}