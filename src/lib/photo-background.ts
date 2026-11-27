/** Corner-anchored removal: side pixels are never allowed to become new background colours. */
export function removePhotoBackground(px: Uint8ClampedArray, w: number, h: number) {
  if (!w || !h || (px[3] ?? 255) < 250) return;
  const corners = [0, w - 1];
  const refs = corners.map(i => [px[i * 4] ?? 0, px[i * 4 + 1] ?? 0, px[i * 4 + 2] ?? 0]);
  const seen = new Uint8Array(w * h), queue: number[] = [];
  const background = (i: number) => {
    const x = i % w, y = Math.floor(i / w);
    // Preserve the head even when skin or a cap resembles the studio background.
    if (x > w * .25 && x < w * .75 && y < h * .58) return false;
    // Protect the supplied torso and shoulders, including light-coloured jerseys.
    if (y >= h * .58 && x >= w * .08 && x <= w * .92) return false;
    return refs.some(([r = 0, g = 0, b = 0]) => Math.abs((px[i * 4] ?? 0) - r) + Math.abs((px[i * 4 + 1] ?? 0) - g) + Math.abs((px[i * 4 + 2] ?? 0) - b) < 65);
  };
  const visit = (i: number) => { if (seen[i]) return; seen[i] = 1; if (background(i)) queue.push(i); };
  for (let x = 0; x < w; x++) visit(x);
  for (let y = 0; y < h; y++) { visit(y * w); visit(y * w + w - 1); }
  for (let cursor = 0; cursor < queue.length; cursor++) {
    const i = queue[cursor]; if (i === undefined) continue;
    px[i * 4 + 3] = 0;
    const x = i % w, y = Math.floor(i / w);
    if (x) visit(i - 1); if (x < w - 1) visit(i + 1);
    if (y) visit(i - w); if (y < h - 1) visit(i + w);
  }
  // Never delete detached components: they may be hair, shoulders or shirt details.
}