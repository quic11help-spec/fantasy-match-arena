/** Client-safe pure logic for the admin "screenshot se contests" feature. */

export type ScannedContest = { name: string; entryFee: number; prize: number; spots: number };

/** Strict JSON schema the gateway model must answer with. */
export const CONTEST_SCAN_SCHEMA = {
  type: "object",
  properties: {
    contests: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          entryFee: { type: "number" },
          prize: { type: "number" },
          spots: { type: "integer" },
        },
        required: ["name", "entryFee", "prize", "spots"],
        additionalProperties: false,
      },
    },
  },
  required: ["contests"],
  additionalProperties: false,
};

export const CONTEST_SCAN_PROMPT = `You are reading a screenshot of a fantasy cricket app's contest list page.
Extract EVERY contest row visible in the screenshot, in the same order.
For each contest return:
- name: the contest title exactly as shown (e.g. "Mega", "Grand", "Beginner", "Winner Takes All").
- entryFee: entry fee in rupees as a number (₹49 -> 49).
- prize: total prize pool in rupees as a number. Convert Indian labels: "₹60.46 Lakhs" -> 6046000, "₹1.5 Crores" -> 15000000. If only a first prize is shown, use that value.
- spots: total spots/teams shown, else 0.
Rules: only contests actually visible in the screenshot; numbers without commas or currency symbols; never invent contests.
Return JSON matching the schema exactly.`;

/** Keep only sane rows: positive fee and prize, dedupe, hard cap. */
export function normalizeScannedContests(raw: unknown): ScannedContest[] {
  const list = (raw as { contests?: unknown } | null)?.contests;
  if (!Array.isArray(list)) return [];
  const out: ScannedContest[] = [];
  const seen = new Set<string>();
  for (const item of list) {
    if (out.length >= 30) break;
    if (!item || typeof item !== "object") continue;
    const c = item as Record<string, unknown>;
    const entryFee = Number(c["entryFee"]);
    const prize = Number(c["prize"]);
    const spots = Number(c["spots"]);
    if (!Number.isFinite(entryFee) || entryFee <= 0) continue;
    if (!Number.isFinite(prize) || prize <= 0) continue;
    const name = typeof c["name"] === "string" ? c["name"].trim().slice(0, 60) : "";
    const row: ScannedContest = {
      name: name || `Contest ${out.length + 1}`,
      entryFee: Math.round(entryFee * 100) / 100,
      prize: Math.round(prize),
      spots: Number.isFinite(spots) && spots > 0 ? Math.round(spots) : 0,
    };
    const key = `${row.name}|${row.entryFee}|${row.prize}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(row);
  }
  return out;
}

/** Join all assistant output_text parts of a Responses-API reply. */
export function scanResponseText(res: unknown): string {
  const output = (res as { output?: unknown } | null)?.output;
  if (!Array.isArray(output)) return "";
  const parts: string[] = [];
  for (const item of output) {
    const content = (item as { content?: unknown } | null)?.content;
    if (!Array.isArray(content)) continue;
    for (const part of content) {
      const p = part as { type?: unknown; text?: unknown };
      if (p?.type === "output_text" && typeof p.text === "string") parts.push(p.text);
    }
  }
  return parts.join("");
}

/** Read a screenshot to a data URL, downscaling very large files so the request stays light. */
export async function readImageAsDataUrl(file: File): Promise<string> {
  const raw = await new Promise<string>((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(String(fr.result));
    fr.onerror = () => reject(new Error("Image padhne me dikkat"));
    fr.readAsDataURL(file);
  });
  if (raw.length <= 3_500_000) return raw;
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const im = new Image();
    im.onload = () => resolve(im);
    im.onerror = () => reject(new Error("Image kholne me dikkat"));
    im.src = raw;
  });
  const scale = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight, 1));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) return raw;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.85);
}
