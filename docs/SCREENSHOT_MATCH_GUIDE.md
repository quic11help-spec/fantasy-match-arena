# Screenshot Match Guide (A to Z) — for any AI/developer editing this repo

The owner sends screenshots of a COMPLETED match from the original fantasy app.
You rebuild that match inside this app as a **display-only reference** that shows
on the owner's Home / My Matches / Leaderboard / Team (DT + CR) screens.
Read this whole file before touching anything. Follow it exactly.

---------------------------------------------------------------------------
## 0. Golden rules (never break)
1. **Never ask the owner questions.** Build from the photos. Date = screenshot timestamp.
2. **Display only. Never touch wallets / balances / transactions.**
   - Frozen settlement payouts in the DB row stay **0**.
   - Winnings are shown only through `final_snapshot.referenceResults` / reference modules.
3. **Never edit or delete older matches, their faces (portraits), entries or receipts.**
4. Every new match gets **rank 1, rank 2 and rank 3** ready, each with its **own full team (11 players + C + VC)**.
5. New match is **admin-only**: base DB row stored with **no owner `userId`**, so it shows nowhere
   until the owner applies a rank in **Admin → Rank Switch**.
6. Register the new match in `RANK_SWITCH_MATCH_IDS` (`src/lib/reference-rank-switch.ts`).
   Only matches built on request go in that list — never add old DB matches.
7. Schema changes go in `drizzle/migrations/` only. Never create `supabase/migrations/`.
8. Do not put the DT shield/badge inside player photos. CR view must show no DT.
9. Read `AGENTS.md` and `src/lib/AGENTS.md` first.

---------------------------------------------------------------------------
## 1. What the owner sends (photos)
- Match result / leaderboard screenshot(s): team names, date, prize pool, spots,
  prize ladder (rank → amount), podium rows (user name, team no. like T18, points, winning).
- Owner's teams list (how many teams he has → `T` number).
- **Team photo for rank 1, rank 2, rank 3** (ground view = DT, list view = CR):
  player names, roles (WK/BAT/AR/BOWL), captain (C, 2x) and vice-captain (VC, 1.5x),
  points per player, which players are in the Dream Team.

## 2. The winning / team-count rule (MOST IMPORTANT)
- **Owner team count = the winning team's T number.** T18 → 18 teams, T6 → 6, T3 → 3.
- Exactly **ONE** team is the ranked winner → shows its real screenshot winning.
- All the other **N-1** teams → show **₹49 each**, in **mixed order** (use `ownerRefundTeams`).
- Example: Rank 1 is T18 winning ₹1,92,320 → 1 team ₹1,92,320 + 17 teams × ₹49.
- When a rank is switched in admin, team count follows **that rank's** T number (never the base count).
- The match the owner set **LAST** in Rank Switch shows its real winning on Home/My Matches;
  every other match of that number shows the "Old matches winning" (₹49 or ₹60) chosen in the same admin section.
  (Handled automatically via `final_snapshot.rankAppliedAt` and `oldWinPayouts` — do not hand-edit.)

## 3. Files to create / edit (copy the ADKR–DV 2 Dec match as the template)
Template: `src/lib/adkrdv02-owner-reference.ts` (+ `.test.ts`). Name new one like
`<team1><team2><day>-owner-reference.ts`, e.g. `indpak05-owner-reference.ts`, prefix `indpak05`.

### 3a. New module `src/lib/<prefix>-owner-reference.ts`
- `<PREFIX>_OWNER = { id: '<new fixed uuid>', ownerId: '1a6dc5f3-4f39-49d4-9062-40753f2014b0', winning, spots, prize, winningLabel }`
- `<PREFIX>_TIERS` = the prize ladder exactly from the screenshot (`{from,to,amount}`; `wasAmount`/`wasTo` if the screenshot shows a strikethrough). Do not invent missing bands (gaps are auto-filled for display by `fillTierGaps`).
- `podium` = rows `[user, code, 'T<n>', points, rank, payout]` exactly as in the screenshot (ranks 1..5 typical).
- `ownerExtra = ownerRefundTeams('<prefix>', N, winnerTeamNo)` → the N-1 ₹49 teams.
- `field = winningReferenceField({prefix, startRank, count:300, topPoints, tiers})` → lower leaderboard users (labelled reference/test data).
- `<prefix>OwnerEntries()` and `<prefix>OwnerResults()` — entry ids for podium must be `'<prefix>-owner-rank-1'`, `-rank-2`, `-rank-3`.
- `<PREFIX>_ROSTERS: Record<1|2|3, {roster, captain, vice}>` — one roster per rank.
  Row = `[name, role, side(0 = first team, 1 = second team), screenshot points INCLUDING C/VC multiplier, inDreamTeam]`.
  `captain`/`vice` = index in the roster. Exactly 11 players. Points are divided back by 2 / 1.5 in code.
- `<prefix>OwnerTeam(contestId, entry, sides)` — returns the team for the rank (player ids `'<prefix>-r<rank>-p<i>'`).

### 3b. Register it everywhere (search `ADKRDV02` and add yours next to each)
- `src/lib/completed-reference-team.ts` → add `<prefix>OwnerTeam(...)` to the chain (DT + CR team screen).
- `src/lib/owner-rank-reference.ts` → contest selector (sides + day), completed list, `ownerReferenceTiers` (prize tiers).
- `src/lib/contest-model.ts` → spots count.
- `src/lib/my-wins.ts` → add id to the selected ids list.
- `src/components/come/ContestTabs.tsx` → winning label (e.g. "₹1.92 Lakhs") if needed.
- `src/lib/reference-rank-switch.ts` → add `<PREFIX>_OWNER.id` to `RANK_SWITCH_MATCH_IDS`.
- `src/lib/player-portraits.ts` → add `if (playerId?.startsWith('<prefix>-'))` map: player name → portrait file.
  Reuse an existing face from an older match folder if the same player exists; otherwise cut the face from the
  screenshot (transparent PNG, full body/alpha kept, no DT shield) into `src/assets/<prefix>-players/<name>.png`
  via `lovable-assets` pointer (`.asset.json`). Silhouette in screenshot → keep silhouette. Add the new folder to
  the exclusion list in `autoIndex` so new faces never replace older matches' faces.

### 3c. Database row (Lovable Cloud, table `match_contests`)
- Insert ONE row with id = `<PREFIX>_OWNER.id`: `private_testing = true`, completed/finalized,
  `entries` = `<prefix>OwnerEntries()` **with NO owner userId on the winner** (admin-only),
  `final_snapshot.referenceResults` = `<prefix>OwnerResults()`, frozen payouts all **0**,
  no provider id, match teams/day/start from the screenshot.
- Done via an idempotent SQL data step (`insert ... on conflict (id) do nothing`). Never touch wallets/transactions.

### 3d. Test `src/lib/<prefix>-owner-reference.test.ts`
Copy the ADKR–DV test: 11 players per rank, captain/vice exist, rank 1 shows the screenshot winning,
N-1 teams are ₹49, frozen payouts zero, prize tiers match screenshot. Run `bunx vitest run src/lib/<prefix>* --maxWorkers=2`.

## 4. How the owner uses it (Admin → Rank Switch)
1. Admin panel → Rank Switch → pick the match.
2. Enter the mobile number → choose Rank 1 / 2 / 3 → (choose "Old matches winning" ₹49 or ₹60) → Apply.
3. That number now sees: chosen rank's real winning + (T-1) × ₹49, the rank's own team on DT/CR.
   Older matches of that number show ₹49/₹60. Wallet does NOT change.

## 5. Checks before saying "done" (mandatory)
- Build OK, tests pass.
- Apply rank 1, 2, 3 for a test number and check: Home card, My Matches → Completed card (winning amount),
  Leaderboard (lower users visible, tied ranks kept), Team screen DT view (photos correct) and CR view (no DT).
- Then remove the test number's data. Do not use/alter the owner's real wallet.
- Commit and push to `main`. The owner then presses **Publish** in Lovable → live on comeapp.space.

## 6. Never do
- Never credit winnings to a real balance or create transactions for screenshot matches.
- Never change the old matches' rosters, faces, payouts or ids.
- Never add the owner's userId to the base row (it would show without Rank Switch).
- Never guess missing data (owner points, missing prize bands) — leave unavailable.
- Never edit `src/integrations/supabase/client.ts`, `types.ts`, `.env`, `src/routeTree.gen.ts`.
