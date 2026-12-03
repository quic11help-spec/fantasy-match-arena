# CLAUDE.md — read this first (fast start)

Do NOT scan the whole repo. It has 1000+ files. Read only this file, then
`AGENTS.md` (rules) and, for screenshot matches, `docs/SCREENSHOT_MATCH_GUIDE.md`.
Open only the files the task needs.

## What this app is
"come" fantasy-cricket app (comeapp.space). Stack: TanStack Start + React +
Tailwind v4, backend = Lovable Cloud (Supabase). Publishing is done by the owner
in Lovable — you only push to `main`.

## Where things live
| Task | Files |
| --- | --- |
| Screens/UI (430px phone frame) | `src/components/come/*` |
| Pages (URLs) | `src/routes/*` (`/match`, `/live`, `/completed`; signed-in pages under `src/routes/_authenticated/`) |
| Server functions (admin, wallet, contests) | `src/lib/*.functions.ts` (main: `come.functions.ts`, `contests.functions.ts`, `entries.functions.ts`) |
| Screenshot match modules | `src/lib/<teams><day>-owner-reference.ts` + `.test.ts` (template: `adkrdv02-owner-reference.ts`) |
| Admin Rank Switch | `src/lib/reference-rank-switch.ts` (`RANK_SWITCH_MATCH_IDS`), `src/components/come/ReferenceRankAdmin.tsx` |
| Old-win ₹49 logic | `src/lib/owner-old-wins.ts`, `src/lib/my-contests.ts` |
| Team/leaderboard display | `src/lib/completed-reference-team.ts`, `src/components/come/ContestViews.tsx` |
| Player photos | `src/lib/player-photo*`, `PlayerPortrait` component |
| Points rules | `src/lib/dream11-points.ts`, `src/lib/cricbuzz.ts` |
| Login (phone + OTP) | `src/lib/phone.ts` |
| DB schema changes | `drizzle/migrations/` only (never `supabase/migrations`) |

## Never edit
`src/integrations/supabase/*`, `src/routeTree.gen.ts`, `.env`, `supabase/config.toml`.

## Hard rules (short)
- Never change wallet balances, payouts or old matches. Screenshot payouts stay 0 in frozen settlement.
- Never invent data that is not in the owner's photos.
- Screenshot match: owner team count = winner's T number; 1 real win, others ₹49. Add the match id to `RANK_SWITCH_MATCH_IDS`.
- Copy an existing module instead of designing new structure.

## Check before push
`bunx vitest run src/lib/<your-file>.test.ts` (run only the related tests, not the whole suite).
Then commit and push to `main`.
