import { removePhotoBackground } from "./photo-background";
import { portraitBounds, portraitPlacement } from "./portrait-fit";
/** Removes flat studio backgrounds conservatively, preserving the player's face. */
const cache = new Map<string, Promise<string | null>>();

function proxied(url: string) {
  try {
    const u = new URL(url, location.href);
    return u.origin === location.origin || /^(data|blob):/.test(u.protocol) ? u.toString() : `/player-photo?u=${encodeURIComponent(u.toString())}`;
  } catch { return url; }
}

export function cutout(url: string, savedPortrait = false): Promise<string | null> {
  const key = `${savedPortrait ? "saved" : "source"}:${url}`;
  let hit = cache.get(key);
  if (!hit) { hit = run(url, savedPortrait).catch(() => null); cache.set(key, hit); }
  return hit;
}

async function run(url: string, savedPortrait: boolean): Promise<string | null> {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.src = proxied(url);
  await img.decode();
  const w = img.naturalWidth, h = img.naturalHeight;
  if (!w || !h) return null;
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h);
  if (!savedPortrait) removePhotoBackground(data.data, w, h);
  ctx.putImageData(data, 0, 0);
  const bounds = portraitBounds(data.data, w, h);
  if (!bounds) return null;
  const fitted = document.createElement("canvas");
  // Size the square to the source detail (no needless upscale), so the photo is resampled only once on screen.
  const size = Math.min(720, Math.max(160, Math.ceil(Math.max(bounds.width, bounds.height) * 1.06)));
  fitted.width = size; fitted.height = size;
  const output = fitted.getContext("2d");
  if (!output) return null;
  output.imageSmoothingEnabled = true;
  output.imageSmoothingQuality = "high";
  const placement = portraitPlacement(bounds.width, bounds.height, size);
  output.drawImage(canvas, bounds.x, bounds.y, bounds.width, bounds.height, placement.x, placement.y, placement.width, placement.height);
  const blob = await new Promise<Blob | null>((r) => fitted.toBlob(r, "image/png"));
  return blob ? URL.createObjectURL(blob) : null;
}
