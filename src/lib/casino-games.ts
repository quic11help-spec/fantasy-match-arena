// Casino payout tables; real-money rounds are decided server-side (casino_play / casino_mines_*).
export type CasinoMode = "mines" | "dice" | "wheel" | "slots" | "updown" | "dragontiger" | "andarbahar";
export const WHEEL = [0, 1.5, 0, 2, 0, 1.2, 0, 3, 0, 1.5, 0, 5];
export const SLOT_SYMBOLS = ["💎", "🔔", "🍒", "7️⃣", "⭐", "🍋"];
const SLOT_PAY: Record<string, number> = { "💎": 20, "7️⃣": 15, "⭐": 10, "🔔": 6, "🍒": 4, "🍋": 3 };
/** Mines multiplier after `safe` safe picks with `mines` mines on 25 tiles (97% RTP). */
export function minesMultiplier(safe: number, mines: number): number {
  let m = 1;
  for (let i = 0; i < safe; i++) m *= (25 - i) / (25 - mines - i);
  return Math.floor(m * 0.97 * 100) / 100;
}
/** Dice roll 0-99.99 under target pays 97/target. */
export const diceMultiplier = (target: number) => Math.floor((97 / target) * 100) / 100;
export function slotPayout(reels: string[]): number {
  const first = reels[0];
  if (first === undefined || reels.length !== 3) return 0;
  if (first === reels[1] && reels[1] === reels[2]) return SLOT_PAY[first] ?? 0;
  if (reels[0] === reels[1] || reels[1] === reels[2] || reels[0] === reels[2]) return 1.5;
  return 0;
}
/** 7 Up 7 Down: two dice; up/down pay 2x, exactly 7 pays 5x. */
export function updownPayout(sum: number, pick: "down" | "seven" | "up"): number {
  if (sum === 7) return pick === "seven" ? 5 : 0;
  return (sum > 7 ? "up" : "down") === pick ? 2 : 0;
}
export const MODES: Record<string, { mode: CasinoMode; title: string }> = {
  mines: { mode: "mines", title: "Mines" }, chicken: { mode: "mines", title: "Chicken" }, chicken2: { mode: "mines", title: "Chicken Road2" },
  gorush: { mode: "mines", title: "Go Rush" }, twist: { mode: "wheel", title: "Twist" },
  dice: { mode: "dice", title: "Dice" }, limbo: { mode: "dice", title: "Limbo" }, wheel: { mode: "wheel", title: "Wheel" }, crazy: { mode: "wheel", title: "Crazy Time" }, icefish: { mode: "wheel", title: "Ice Fishing" },
  garuda1000: { mode: "slots", title: "Fortune Garuda 1000" }, garuda500: { mode: "slots", title: "Fortune Garuda 500" }, gems: { mode: "slots", title: "Fortune Gems" },
  gems2: { mode: "slots", title: "Fortune Gems 2" }, gems3: { mode: "slots", title: "Fortune Gems 3" }, gems500: { mode: "slots", title: "Fortune Gems 500" },
  money: { mode: "slots", title: "Money Coming" }, pappu: { mode: "slots", title: "Pappu" },
  jackpotfish: { mode: "slots", title: "Jackpot Fishing" }, caishen: { mode: "slots", title: "Cai Shen Fishing" }, dragonfish: { mode: "slots", title: "Dragon Fishing 2" },
  "7up": { mode: "updown", title: "7UP 7DOWN" }, dtiger: { mode: "dragontiger", title: "Dragon Tiger" }, andar: { mode: "andarbahar", title: "Super Andar Bahar" },
  callbreak: { mode: "dragontiger", title: "Call Break" },
};

export function casinoGame(value: string) {
  return Object.prototype.hasOwnProperty.call(MODES, value) ? MODES[value] : undefined;
}
/** Original Come Mines ladder: 99% RTP, floored to 2 decimals (3 mines → x1.12, x1.28, x1.47, x1.71, x1.99). */
export function originalMinesMultiplier(safe: number, mines: number): number {
  let m = 1;
  for (let i = 0; i < safe; i++) m *= (25 - i) / (25 - mines - i);
  return Math.floor(m * 0.99 * 100 + 1e-9) / 100;
}

/** Original Come Aviator crash point: 99% RTP, floored to 2 decimals, never below 1.00. */
export function originalAviatorCrash(r: number): number {
  const x = Math.floor((0.99 / (1 - Math.min(Math.max(r, 0), 0.999999))) * 100) / 100;
  return Math.max(1, x);
}
/** Multiplier shown after `ms` of flight (exponential growth like the original). */
export function aviatorMultiplierAt(ms: number): number {
  return Math.floor(Math.exp(0.00006 * Math.max(ms, 0)) * 100) / 100;
}
/** Server card index 0-51 → label; rank = n % 13 (A lowest), suit = n / 13. */
export const cardLabel = (n: number) => `${["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"][n % 13]}${["♠", "♥", "♦", "♣"][Math.floor(n / 13)]}`;
/** Original Come Dice: chance = 100 - target (Over) or target (Under); multiplier = 99 / chance floored to 4 dp. */
export function originalDiceOdds(target: number, over: boolean) {
  const chance = over ? 100 - target : target;
  return { chance, multiplier: Math.floor((99 / chance) * 10000) / 10000 };
}
/** Original Come Wheel: 30 segments per difficulty (99% RTP); must match casino_wheel_segments on the server. */
const L = [1.5, 1.2, 1.2, 1.2, 0, 1.2, 1.2, 1.2, 1.2, 0];
const M = [0, 1.5, 0, 2, 0, 1.5, 0, 2, 0];
export const WHEEL_SEGMENTS: Record<"low" | "medium" | "high", number[]> = {
  low: [...L, ...L, ...L],
  medium: [...M, 3, ...M, 4, ...M, 1.7],
  high: [...Array(29).fill(0), 29.7],
};
/** Original Limbo: win chance = 99 / target. */
export const limboChance = (target: number) => 99 / target;

/** Original Come Chicken: hazards per difficulty over 20 lanes; payout ladder with 98% RTP (matches server casino_chicken_multiplier). */
export const CHICKEN_HAZARDS = { easy: 1, medium: 3, hard: 5, daredevil: 10 } as const;
export type ChickenDifficulty = keyof typeof CHICKEN_HAZARDS;
export function chickenMultiplier(steps: number, hz: number): number {
  let m = 1;
  for (let i = 0; i < steps; i++) m = (m * (20 - i)) / (20 - hz - i);
  return Math.floor(m * 0.98 * 100 + 1e-9) / 100;
}
export function chickenLadder(d: ChickenDifficulty): number[] {
  const hz = CHICKEN_HAZARDS[d];
  return Array.from({ length: 20 - hz }, (_, i) => chickenMultiplier(i + 1, hz));
}
