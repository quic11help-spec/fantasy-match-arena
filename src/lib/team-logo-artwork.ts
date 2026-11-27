/** All sizes share one identity; original source artwork always wins. */
const sourceRecoveryPending = new Set(['EMB', 'EMR', 'AJM', 'ABD', 'DUB', 'BNA']);

export function teamLogoArtwork(
  code: string,
  sources: Record<string, string>,
  saved: Record<string, string>,
  legacy: Record<string, string>,
  fallback?: string,
): string | undefined {
  // Transparent missing-import pointers are not artwork and cannot hide a real saved crest.
  const candidates = sourceRecoveryPending.has(code)
    ? [sources[code]]
    : [sources[code], saved[code], legacy[code]];
  return candidates.find(url =>
    typeof url === 'string' && url.trim().length > 0 && !url.includes('/missing-placeholder.png'),
  ) ?? fallback;
}