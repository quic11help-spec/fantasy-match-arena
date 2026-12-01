<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Imported project rules
- Shared portrait-fit preserves all alpha pixels and aspect ratio to prevent body clipping.
- Prediction surfaces share original YES/NO artwork and isMarketOpen; refresh current markets every minute without reopening old bets or changing saved multipliers.
- Home and My Matches reconcile stale active duplicates against completed display cards through withoutCompletedDuplicates; this never finalizes contests or writes payouts.

- UI uses src/components/come in one 430px phone frame; failed route imports reload once per minute, preserving URL/session without loops.
- Match links share stage-based destinations: upcoming → /match, live → /live, completed → /completed; explicit parent exits work for directly opened previews.
- Warm completed-match and contest caches, preload team art and reuse presentation identity without changing authorization.
- Joined cards retain stored match_key for lookups; display dates cannot reconstruct custom keys.

- Login = mobile number + OTP; each number maps to an internal email (src/lib/phone.ts). Signup is open: a new number gets an account (balance 0) on its first successful OTP, because the owner wanted any number to log in like a normal fantasy app.
- Wallet requests remain admin-approved; paid contest joins use an authenticated atomic database debit plus receipt, never client balance writes. Shared match entry screens reuse one journey; private simulations never charge.
- Automatic winning uses saved contest/entry identities, finalized API snapshots, tied-rank prize sharing and server-side recalculation; finalization credits every real entry's saved payout (public and private) because the owner chose automatic settlement.
- API-linked leaderboard teams store eleven player names plus captain and vice-captain in match-specific settings; derive points and tied ranks rather than accepting manual scores, and label generated competitors as test data.
- Saved contest entries use stable entry/player identities in match_contests; private admin-only simulations remain separate from public results, final provider snapshots preserve historical points, and team views never settle wallet payouts.
- New private contests bind private_owner_id to the authenticated creator; RLS restricts editing to that admin; reading is limited to that admin plus users who have a saved entry in the contest, so placed winners see their own teams without wallet changes.
- Use the shared rank-access predicate for leaderboard links and direct team rendering so locked lower-ranked rows remain visible without showing their rosters.
- Admin exact-rank placement in private simulations demotes only simulated (unsaved) competitors to the lowest field score; saved teams are never moved and the field size stays constant.
- Fantasy points are computed in-app with Dream11 T20 rules (src/lib/dream11-points.ts), primarily from the Cricbuzz scorecard + commentary (src/lib/cricbuzz.ts) for dot balls, direct-hit run outs and near-real-time updates; the paid provider supplies names (via cricbuzz_id) and is the fallback, and its ruleset 0 is used only for the playing-XI name list.
- Joined live cards preserve the provider ID separately from their display ID and reconcile with the live feed; live standings use saved rosters and current API points only.
- Live payout presentation uses the same contest prize tiers as Winnings and splits occupied prizes among tied API-scored entries; estimates never write balances or replace finalized results.
- Pre-lineup fields use saved-roster C/VC variants without invented points.
- Finalization persists the provider-confirmed final innings and completed status alongside frozen API points so saved match cards never retain live scores.
- Completed cards and team previews share display-only reference rosters/portraits; unknown rosters stay empty. Scoring/settlement use API snapshots, never screenshot points or wallet adjustments.
- Additional account screenshot references use viewer-scoped fixture selection and participant read access; frozen payouts remain zero so reference credits cannot auto-settle twice.
- Owner wallet corrections are one-off/idempotent. final_snapshot.presentationPayouts is viewer-only display data; never alter frozen results or wallet settlement from display corrections.
- Owner reference contest selection uses a shared viewer-only predicate in match reads and joined cards; hide superseded contests without deleting saved entries, receipts or other users' access.
- Owner home selection is presentation-only after identity resolves; preserve match history and wallets.
- Bank cards restore from user-scoped storage or own withdrawal history, never the legacy shared key.
- Withdraw screens show the saved account number and IFSC in full, as in the real app; only the compact Account-page summary uses the shared mask formatter. Keep originals for editing and submission to avoid payment corruption.
- Withdrawal previews are owner-only client-side samples with bounded rows and cleaned-up timers; never write transactions or balances or show samples to other users, so testing cannot affect payouts.
- Contest/team exits use contestReturnMatch with the stored match_key, not a reconstructed display key, so returning to My Contests queries the same fixture.
- Normalize source player-role labels and exclude provider default shields through the shared player-presentation helper; preserve unknown roles and unavailable statistics rather than guessing sports data.
- Owner live contest screenshot overrides are display-only and scoped to its exact private contest; never write payout configuration, API points or wallet balances from reference images.
- Live points must survive a CricketData outage/daily hit limit: known fixtures map to Cricbuzz ids in dream11-points (scored from Cricbuzz alone), and last-good provider data is shared across server instances via the service-only provider_cache table.
- Screenshot-extracted portraits must never contain the DT shield because CR view must show no DT; scripts/health_check.py no longer exists in the repo, so check team/photo/winning changes by hand.

- New owner screenshot corrections use a dedicated reference module and an idempotent transactional data correction; stored payouts remain zero to prevent later automatic double credit.
- Apply dated upcoming screenshot revisions only from their capture time, sorting the current list by start time while preserving provider identity and historical presentation.
- Withdraw bank card: admin sets profiles.bank_details via adminSetBank; it overrides a device-saved card when bank_set_at is newer, so the admin's change always reaches the user.

- Public payout history stays read-only via a validated source feed; archive lineups never enter wallet settlement.

<!-- AGENT-MEMORY:BEGIN -->
- Multi-account copies of the same screenshot use separate contest IDs and one shared roster/portrait resolver; account selectors stay scoped so existing winners and financial identities are never reassigned.
- Build new lower screenshot-reference fields through winningReferenceField; use isWinningReferenceEntry and winningBoardLimit across display surfaces so all reference names remain labeled and visible without entering settlement or changing old records.
- Demo game routes must not expose local wagers or fabricated wallet balances; only server-settled games are playable, and Aviator bets only through the server-settled casino_aviator_start/status/cash wallet functions.
- Screenshot queries and admin lists apply referenceTeamIdentity per account on provider-free private references; explicit name saves synchronize that account only, keeping results/financial identities unchanged.
- New screenshot fixtures use one dedicated reference module registered in completed-team, prize, size and owner-list selectors; zero frozen payouts keep presentation separate from wallet corrections.
- Schema changes go through drizzle/migrations (the migration tool writes there); never add supabase/migrations.
- Missing imported images use a transparent placeholder pointer; list in .lovable/missing-images.txt.
- Fixture-specific screenshot portraits resolve by stable player ID before name fallbacks, so new reference artwork cannot replace historical faces.
- Multiple screenshot ranks in one fixture use rank-specific roster/player IDs and share unchanged portraits; this preserves existing winners while adding a new team preview.
- Screenshot leaderboards preserve supplied tied ranks during viewer-first ordering; numbering must not convert shared ranks into consecutive places.
- Account screenshot history cards with no supplied contest/roster remain display-only; never create empty paid contests or credit their historical amounts, so incomplete references cannot affect wallets.
- AUS–ENG November 21 screenshot presentation uses its dedicated module and player-ID-scoped portraits; this preserves earlier match faces and zero wallet settlement.
- PlayerPortrait prioritizes explicit app-saved photos before name fallbacks and preserves their alpha; future paid-team saves retain only canonical squad photos, preventing identity drift and client-supplied photo injection.
- Completed Stats shares the read-only reference-roster projection with team previews; frozen points, payouts and stored rosters stay unchanged.
<!-- AGENT-MEMORY:END -->
- Race prize-pool/podium and Explore destination icons use source asset pointers; presentation changes never copy original-account qualification, wagers or rewards.
- Native game artwork uses source asset pointers under game-specific selectors; shared category-navigation keeps child routes selected without altering wallet logic.
- Per-game source measurements live in component-imported CSS with a native-game class so matching one game cannot resize another or fantasy screens.
- Native audio is mapped per game in original-game-sounds and played by game-sound after gesture unlocking; missing source events stay silent and looping ambience stops on exit/mute, preserving mobile playback and wallet isolation.

- DV–MIE screenshot presentation uses a dedicated fixture module and player-ID-scoped photos; missing owner roster/points and unsupplied prize bands stay unavailable rather than invented.
- DV–MIE rank-two projection uses separate player IDs and reuses unchanged fixture portraits; keep its screenshot silhouette and original entry ownership so the first winner and financial identities remain unchanged.
- BH–AS screenshot references use dedicated player-ID-scoped portraits and explicit screenshot silhouettes; reference payouts never enter settlement, preserving older faces and real wallets.
- BH–AS rank-two revisions use a separate owner contest and rank-scoped player IDs with shared unchanged portraits; keep the rank-one saved record intact and select only the requested revision for owner history.
- IND-A–PKS screenshot presentation uses a dedicated reference module and ID-scoped original cutouts; preserve screenshot silhouettes and keep its frozen settlement payouts zero.

- PAK-W–SL-W screenshot presentation uses its own fixture and ID-scoped original portraits; wallet corrections require separately confirmed refund counts, and frozen payouts stay zero.

- DV–SW screenshot references use dedicated fixture/player IDs and source cutouts; preserves earlier faces and keeps frozen settlement zero.
- DV–SW owner rank revisions use separate contest IDs, rank-scoped rosters and shared portraits; select only the current owner version, preserve the first record and keep wallet corrections explicit and idempotent.
- Missing preceding-team display scores use withEstimatedPoints with supplied scored winners and payout tiers, not hardcoded totals/ranks; persist only referenceResults so frozen scoring and wallet settlement remain unchanged.
- ENG–AUS November 24 uses its own fixture and ID-scoped screenshot portraits with zero frozen payouts; the prior-match residual belongs only in an explicit wallet correction, never an extra contest team.
- Saved match lists never wait for live feeds; root loads original fonts before revealing content to prevent fallback swaps.
- Remove unused demo UI; unavailable tiles prevent fake integrations.

- Withdrawal Block: admin holds withdrawals via admin_set_withdraw_block (audited in account_suspensions); blocked users re-enter bank details through submit_withdraw_reverify and request_withdraw refuses while held. Never charge a fee or redirect to payment to release a hold, because fee-to-unlock withdrawals defrauds users.
