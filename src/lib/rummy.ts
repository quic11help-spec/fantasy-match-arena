// Free 13-card rummy vs computer (no jokers, no wallet). Card = rank 1..13 + suit 0..3.
export type Card = { r: number; s: number; id: string };
export const SUITS = ["♠", "♥", "♦", "♣"];
export const RANKS = ["", "A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
export function deck(): Card[] {
  const d: Card[] = [];
  for (let k = 0; k < 2; k++) for (let s = 0; s < 4; s++) for (let r = 1; r <= 13; r++) d.push({ r, s, id: `${k}${s}${r}` });
  for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j]!, d[i]!]; }
  return d;
}
export const isSet = (c: Card[]) => c.length >= 3 && c.length <= 4 && c.every(x => x.r === c[0]!.r) && new Set(c.map(x => x.s)).size === c.length;
export function isSequence(c: Card[]) {
  if (c.length < 3 || !c.every(x => x.s === c[0]!.s)) return false;
  const rs = c.map(x => x.r).sort((a, b) => a - b);
  const run = (a: number[]) => a.every((v, i) => !i || v === a[i - 1]! + 1);
  return run(rs) || (rs[0] === 1 && run([...rs.slice(1), 14]));
}
export const cardPoints = (c: Card) => (c.r === 1 || c.r > 10 ? 10 : c.r);
/** Best split into melds; returns deadwood cards (empty = valid declare). Needs at least one sequence. */
export function bestMelds(hand: Card[]): { melds: Card[][]; deadwood: Card[] } {
  let best = { melds: [] as Card[][], deadwood: hand, score: hand.reduce((a, c) => a + cardPoints(c), 0) };
  const go = (rest: Card[], melds: Card[][], dead: Card[]) => {
    const score = dead.reduce((a, c) => a + cardPoints(c), 0) + rest.reduce((a, c) => a + cardPoints(c), 0);
    if (!rest.length) { const ok = melds.some(isSequence); const s = ok ? score : score + 0.5; if (s < best.score || (s === best.score && ok)) best = { melds, deadwood: dead, score: s }; return; }
    if (score > best.score) return;
    const [first, ...others] = rest;
    // try melds containing first
    const n = others.length;
    for (let mask = 1; mask < 1 << Math.min(n, 12); mask++) {
      const bits = mask.toString(2).split("").filter(b => b === "1").length;
      if (bits < 2 || bits > 3) continue;
      const pick = others.filter((_, i) => mask & (1 << i));
      const m = [first!, ...pick];
      if (isSet(m) || isSequence(m)) go(others.filter((_, i) => !(mask & (1 << i))), [...melds, m], dead);
    }
    go(others, melds, [...dead, first!]);
  };
  go([...hand].sort((a, b) => a.s - b.s || a.r - b.r), [], []);
  return { melds: best.melds, deadwood: best.deadwood };
}
export const canDeclare = (hand: Card[]) => hand.length === 13 && (() => { const b = bestMelds(hand); return b.deadwood.length === 0 && b.melds.some(isSequence); })();
export const deadwoodPoints = (hand: Card[]) => Math.min(80, bestMelds(hand).deadwood.reduce((a, c) => a + cardPoints(c), 0));
