import { aviatorMultiplierAt } from "./casino-games";

export type FlightPhase = "wait" | "fly" | "crash";

/** The visible flight never exceeds the completed round's exact multiplier. */
export function flightDisplayMultiplier(phase: FlightPhase, elapsed: number, crash: number) {
  if (phase === "wait") return 1;
  if (phase === "crash") return crash;
  return Math.min(aviatorMultiplierAt(elapsed), crash);
}

/** Only finished rounds enter the strip when the next waiting period begins. */
export function completedFlightHistory(history: number[], phase: FlightPhase, crash: number) {
  return phase === "wait" ? [crash, ...history].slice(0, 30) : history;
}