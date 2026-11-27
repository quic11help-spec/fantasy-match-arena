import { originalGameSounds, type GameSound } from "./original-game-sounds";
export type { GameSound } from "./original-game-sounds";
/** Original recordings for native games; synthesis remains only for other games. */
let ctx: AudioContext | null = null;
const KEY = "come-sound-off";
const buffers = new Map<string, Promise<AudioBuffer>>();
const active = new Set<AudioBufferSourceNode>();
export const soundEnabled = () => {
  if (typeof window === "undefined") return false;
  try { return localStorage.getItem(KEY) !== "1"; } catch { return true; }
};
export const setSoundEnabled = (on: boolean) => {
  if (typeof window === "undefined") return;
  try { if (on) localStorage.removeItem(KEY); else localStorage.setItem(KEY, "1"); } catch { /* restricted storage */ }
  if (!on) for (const source of active) { source.stop(); active.delete(source); }
};
function audioContext() {
  if (!soundEnabled()) return null;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume().catch(() => {});
    return ctx;
  } catch { return null; }
}
function loadAudio(url: string, context: AudioContext) {
  const cached = buffers.get(url);
  if (cached) return cached;
  const loading = fetch(url).then(response => {
    if (!response.ok) throw new Error("Sound unavailable");
    return response.arrayBuffer();
  }).then(bytes => context.decodeAudioData(bytes));
  buffers.set(url, loading);
  void loading.catch(() => buffers.delete(url));
  return loading;
}
/** Call during the click, before awaiting a wallet request, to unlock mobile audio. */
export function prepareGameAudio(game: string) {
  const context = audioContext();
  if (!context) return;
  for (const url of Object.values(originalGameSounds[game] ?? {})) {
    void loadAudio(url, context).catch(() => {});
  }
}
function recording(url: string, loop = false) {
  const context = audioContext();
  let cancelled = false;
  let source: AudioBufferSourceNode | null = null;
  if (context) void loadAudio(url, context).then(buffer => {
    if (cancelled || !soundEnabled()) return;
    const node = context.createBufferSource(); source = node;
    node.buffer = buffer; node.loop = loop;
    node.connect(context.destination);
    node.onended = () => { active.delete(node); node.disconnect(); };
    active.add(node); node.start();
  }).catch(() => {});
  return () => {
    cancelled = true;
    if (source && active.has(source)) { source.stop(); active.delete(source); }
  };
}
export function startGameAmbience(game: string) {
  const url = originalGameSounds[game]?.background;
  return url ? recording(url, true) : () => {};
}
function tone(f: number, start: number, dur: number, type: OscillatorType = "sine", vol = 0.15, to?: number) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + start;
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
}
export function playSound(s: GameSound, game?: string) {
  if (!soundEnabled()) return;
  const originals = game ? originalGameSounds[game] : undefined;
  if (originals) {
    const url = originals[s];
    if (url) recording(url);
    const coin = s === "win" ? originals.winCoin : undefined;
    if (coin) setTimeout(() => recording(coin), 800);
    return;
  }
  try {
    if (!audioContext()) return;
    if (s === "bet") tone(520, 0, 0.09, "square", 0.08);
    if (s === "tick") tone(900, 0, 0.04, "triangle", 0.06);
    if (s === "win") { tone(660, 0, 0.12, "triangle"); tone(880, 0.1, 0.12, "triangle"); tone(1320, 0.2, 0.25, "triangle"); }
    if (s === "lose") tone(300, 0, 0.35, "sawtooth", 0.08, 90);
    if (s === "takeoff") tone(120, 0, 1.2, "sawtooth", 0.06, 420);
    if (s === "crash") { tone(400, 0, 0.5, "sawtooth", 0.1, 60); tone(80, 0, 0.4, "square", 0.08); }
  } catch { /* audio unavailable */ }
}
