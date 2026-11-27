/** Bounds include every nontransparent pixel: never trim hair, shoulders or shirt. */
export function portraitBounds(px: Uint8ClampedArray, width: number, height: number) {
  let left = width, top = height, right = -1, bottom = -1;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    if ((px[(y * width + x) * 4 + 3] ?? 0) === 0) continue;
    left = Math.min(left, x); top = Math.min(top, y);
    right = Math.max(right, x); bottom = Math.max(bottom, y);
  }
  return right < left ? null : { x: left, y: top, width: right - left + 1, height: bottom - top + 1 };
}

/** Fit the entire subject into a square with headroom; aspect ratio remains unchanged.
 *  The shirt sits flush on the frame bottom so no green line shows above the name chip. */
export function portraitPlacement(width: number, height: number, size = 240) {
  const margin = size * .025;
  const scale = Math.min((size - margin * 2) / width, (size - margin * 2) / height);
  const w = width * scale, h = height * scale;
  return { x: (size - w) / 2, y: size - h, width: w, height: h };
}