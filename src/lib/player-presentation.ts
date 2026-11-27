import type { ContestPlayer, PlayerRole } from "./contest-model";

/** Interpret source labels, never infer a role from a player's name. */
export function normalizePlayerRole(value?: string): PlayerRole | undefined {
  const role = (value ?? "").toLowerCase().replace(/[^a-z]/g, "");
  if (/keeper/.test(role) || /^(wk|wkbatsman|wkbatter|batsmanwk|batterwk)$/.test(role)) return "WK";
  if (/allround/.test(role) || role === "ar") return "AR";
  if (/bowl/.test(role)) return "BOWL";
  if (/bat/.test(role)) return "BAT";
  return undefined;
}

/** CricketData's successfully loaded default shield is not a player portrait. */
export function playerPhoto(value?: string): string | undefined {
  if (!value) return undefined;
  if (/\/missing-placeholder\.png(?:\?|$)/.test(value)) return undefined;
  try {
    const url = new URL(value, "https://local.invalid");
    if (/(^|\.)cricapi\.com$/.test(url.hostname) && /^\/img\/icon\d*\.(png|webp|jpg)$/i.test(url.pathname)) return undefined;
    return value;
  } catch { return undefined; }
}

/** App-saved cut-outs are authoritative; provider photos remain fallbacks. */
export function isSavedPlayerPhoto(value?: string): boolean {
  return !!value && (/^\/(?:__l5e\/assets-v1\/|assets\/)/.test(value) || /^(?:data:image\/|blob:)/.test(value));
}

export function portraitCandidates(image: string | undefined, registered: string | undefined, reference: string | undefined, fallback: string): string[] {
  const photo = playerPhoto(image);
  return [...new Set([...(isSavedPlayerPhoto(photo) ? [photo, registered] : [registered, photo]), reference, fallback].filter((url): url is string => !!url))];
}

export function usesWomenPortrait(side?: string, women = false): boolean {
  return women || /\b(?:women|woman)\b|(?:^|-)W$|\bWomens\b/i.test(side ?? '');
}

/** Called only with a server-validated squad player, never the submitted image. */
export function savedSquadPlayer(player: ContestPlayer): ContestPlayer {
  const image = playerPhoto(player.image);
  return { id: player.id, name: player.name,
    ...(player.role ? { role: player.role } : {}), ...(player.side ? { side: player.side } : {}),
    ...(player.credits !== undefined ? { credits: player.credits } : {}), ...(image ? { image } : {}) };
}