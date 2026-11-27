import { it, expect } from "vitest";
import type { Match } from "@/components/come/MatchCard";
import { accountHistoryReference } from "./account-history-reference";
import { homeMatchCards, withoutCompletedDuplicates } from "./home-match-cards";

const VIEWER = "a5d1213e-82ed-4008-b621-88a23283ac3e"; // account 7489054877
const side = (code: string): Match["a"] => ({ code, name: code, flag: code });
const win: Match = {
  id: "win-utt-yls", a: side("UTT"), b: side("YLS"), day: "15 Nov", time: "Completed",
  format: "T10", league: "Abu Dhabi T10 League, 2026", start: 1794758400000, won: "₹3,83,072", footer: "1 Team · 1 Contest",
};

it("Home strip shows the credited win first plus the account's older completed cards", () => {
  const cards = homeMatchCards([], [win], [], accountHistoryReference(VIEWER));
  expect(cards[0]!.id).toBe("win-utt-yls");
  expect(cards).toHaveLength(13); // 1 credited win + 12 screenshot history cards
  expect(cards.filter((c) => c.id.startsWith("account-history-")).every((c) => c.time === "Completed")).toBe(true);
  // Newest history first: EME–UAB (21:12 IST) before AUS–ENG (16:52 IST).
  expect(cards[1]!.a.code).toBe("EME");
  expect(cards[2]!.a.code).toBe("AUS");
});

it("a completed match already shown as a win or saved team is never listed twice", () => {
  const history = accountHistoryReference(VIEWER);
  const dupe: Match = { ...history[0]!, id: "my-dup", won: "₹267" };
  const cards = homeMatchCards([], [win, dupe], [], history);
  const eme = cards.filter((c) => [c.a.code, c.b.code].sort().join() === "EME,UAB");
  expect(eme).toHaveLength(1);
  expect(eme[0]!.id).toBe("my-dup");
});

it("accounts without screenshot history keep only their own wins and saved teams", () => {
  const cards = homeMatchCards([], [win], [], accountHistoryReference("someone-else"));
  expect(cards.map((c) => c.id)).toEqual(["win-utt-yls"]);
});

it('suppresses a stale In Review duplicate without hiding a later fixture or changing records', () => {
  const stale = { ...win, id: 'stale', day: 'Today', time: 'In Review', stage: 'Live' as const };
  const later = { ...stale, id: 'later', day: '19 Nov', start: (win.start ?? 0) + 4 * 86400000 };
  expect(withoutCompletedDuplicates([stale, later], [win]).map(c => c.id)).toEqual(['later']);
  expect(stale.time).toBe('In Review');
  expect(win.won).toBe('₹3,83,072');
  expect(homeMatchCards([stale], [win], [], []).map(c => c.id)).toEqual([win.id]);
});
