export const nativeGameRules = {
  mines: {
    title: "Mines", rtp: "99%",
    rules: ["Before each round, choose how many mines you want on the 25-tile board.", "Tap an unopened tile. A safe tile increases the potential payout. A mine ends the round and loses the bet.", "Cash out after opening a safe tile to claim the current payout. Opening every safe tile cashes out automatically.", "Fewer mines give more safe tiles and slower payout growth. More mines give fewer safe tiles and higher potential payouts."],
  },
  dice: {
    title: "Dice", rtp: "99%",
    rules: ["Each bet generates a result between 0.00 and 100.00.", "Roll Under wins when the result is strictly below the target. Roll Over wins when it is strictly above the target. An equal result loses.", "Under 60.00 wins at 59.99 or lower; Over 60.00 wins at 60.01 or higher.", "A higher winning chance gives a lower payout multiplier. A lower winning chance gives a higher multiplier."],
  },
  limbo: {
    title: "Limbo", rtp: "99%",
    rules: ["Choose a target multiplier before betting.", "You win when the generated result reaches or exceeds your target. A result below the target loses the bet.", "A higher target gives a higher potential payout and a lower winning chance.", "The payout is your bet multiplied by the selected target, not by the generated result."],
  },
  wheel: {
    title: "Wheel", rtp: "99%",
    rules: ["Choose Low, Medium or High difficulty before betting. Each wheel has 30 segments.", "The result is a randomly selected segment. A multiplier above zero pays the bet multiplied by that value. A zero segment loses the bet.", "Lower difficulty has more winning segments with lower multipliers. Higher difficulty has fewer winning segments with higher multipliers."],
  },
  chicken: {
    title: "Chicken", rtp: "98.00%",
    rules: ["Choose Easy, Medium, High or Expert difficulty before betting.", "Press Go to move the chicken forward. Every successful step increases the reward multiplier.", "A hazard ends the round and loses the bet. Cash out after a successful step to claim the current payout.", "Lower difficulty increases the multiplier slowly with fewer hazards. Higher difficulty increases it faster with more hazards.", "Cash out at 2.00x to receive twice your bet. Reaching the last safe step cashes out automatically."],
  },
  gems: {
    title: "Fortune Gems", rtp: "89.35%",
    rules: ["Three equal symbols pay their displayed multiplier. Any pair pays 1.5x; all different loses.", "The server settles every spin. Winnings are rounded down to whole rupees."],
  },
  updown: {
    title: "7UP 7DOWN", rtp: "83.33%",
    rules: ["Two dice are rolled. Down wins on totals 2–6, Up on 8–12, each at 2x. Seven wins only on exactly 7 at 5x.", "Choose a side before starting Auto; Auto repeats your selected side."],
  },
  dragontiger: {
    title: "Dragon Tiger", rtp: "Varies by pick",
    rules: ["The higher card rank wins; A is lowest. Dragon and Tiger pay 2x. Tie pays 8x.", "A tied deal returns half the stake when Dragon or Tiger was selected. Auto repeats your selected side."],
  },
  andarbahar: {
    title: "Super Andar Bahar", rtp: "Varies by pick",
    rules: ["Cards are dealt alternately to Andar and Bahar until a joker rank matches, for up to forty cards.", "The server's winning side pays 1.9x; winnings round down to whole rupees. Auto repeats your selected side."],
  },
} as const;
export type NativeGame = keyof typeof nativeGameRules;
export const MAX_GAME_BET = 1_000_000;
/** Original stake entry is independent of wallet funds; the server checks funds on Bet. */
export function nativeStake(value: number) {
  return Math.min(MAX_GAME_BET, Math.max(0, Math.round((Number.isFinite(value) ? value : 0) * 100) / 100));
}

/** Keep the existing wallet settlement's floor-to-paise rule in all payout quotes. */
export function quotedPayout(bet: number, multiplier: number) {
  return Math.floor((bet * multiplier + Number.EPSILON) * 100) / 100;
}
export function limboTarget(value: number) {
  return Math.min(1000000, Math.max(1.01, Math.round((Number.isFinite(value) ? value : 2) * 100) / 100));
}
export function diceTarget(value: number) {
  return Math.min(98, Math.max(2, Math.round((Number.isFinite(value) ? value : 50.5) * 100) / 100));
}