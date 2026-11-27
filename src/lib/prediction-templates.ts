/** Deterministic per-match YES/NO questions in the original style; odds derive from yes_pct so payouts stay consistent. */
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
export function predictionTemplates(a: string, b: string, format: string, lockAt: string) {
  const t20 = /t20|t10|100/i.test(format);
  const qs = [
    `${a} score ≥${t20 ? 160 : 250} runs?`,
    `${b} hit ≥${t20 ? 6 : 8} sixes?`,
    `Any player take ≥3 wickets?`,
    `Any player score a ${t20 ? "half-century" : "century"}?`,
    `Any player be dismissed for a duck?`,
  ];
  return qs.map((q) => {
    const question = `${a} vs ${b}: ${q}`;
    const yes = 35 + (hash(question + lockAt) % 31); // 35–65%
    const odds = (p: number) => Math.max(1.05, Math.round((0.95 * 100 / p) * 100) / 100);
    return { question, category: "cricket", lock_at: lockAt, yes_pct: yes, yes_odds: odds(yes), no_odds: odds(100 - yes), status: "open" };
  });
}
