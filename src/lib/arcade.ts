export const arcadeGames = {
  aviator: { name: "Aviator-style Flight", label: "Flight", icon: "plane" },
  limbo: { name: "Limbo", label: "Limbo", icon: "gauge" },
  fruit: { name: "Fruit Dart", label: "Fruit Dart", icon: "apple" },
  memory: { name: "Memory Match", label: "Memory", icon: "cards" },
  chess: { name: "Chess", label: "Chess", icon: "chess" },
  ludo: { name: "Ludo", label: "Ludo", icon: "dice" },
  ludowin: { name: "Ludo Win", label: "Ludo Win", icon: "dice" },
  ludo2: { name: "Ludo 2Dice", label: "Ludo 2Dice", icon: "dice" },
  rummy: { name: "Rummy Points", label: "Rummy Points", icon: "cards" },
  rummyDeals: { name: "Rummy Deals", label: "Rummy Deals", icon: "cards" },
  rummyTour: { name: "Rummy Tournament", label: "Rummy Tournament", icon: "cards" },
  snakes: { name: "Snakes & Ladders", label: "Snakes & Ladders", icon: "dice" },
} as const;
export type ArcadeGame = keyof typeof arcadeGames;
export function isArcadeGame(value: string): value is ArcadeGame {
  return Object.prototype.hasOwnProperty.call(arcadeGames, value);
}
export function multiplierFromDraw(draw: number) {
  return Math.min(100, Math.max(1, Math.floor((0.96 / Math.max(0.0001, 1 - draw)) * 100) / 100));
}
export function validTarget(target: number) {
  return Number.isFinite(target) && target >= 1.1 && target <= 100;
}
export function limboScore(result: number, target: number) {
  return validTarget(target) && result >= target ? Math.floor(target * 10) : 0;
}
export function flightScore(multiplier: number, crash: number) {
  return multiplier < crash ? Math.floor(multiplier * 10) : 0;
}
export function randomDraw() {
  const array = new Uint32Array(1);
  crypto.getRandomValues(array);
  return (array[0] ?? 0) / 4294967296;
}
