# Production release safety checklist — draft only

**Status:** preparation document. Not approval to deploy.  
**Production:** do not merge this branch, apply its migrations, change the production Worker, or alter production D1 until the user explicitly approves the exact release commit and rollout.

## Verified preparation baseline (2026-12-21)

- Staging Worker code deployed: `b2a3657c15378b8ed83371317275603a28dbfe41`; staging D1: `f9957177-77a8-46ac-9f3b-bddf628a31b0`.
- Full staging API smoke run `50857224487`: success, including mining, old-cycle preservation, concurrency, Auto-claim processing, Snapshot/outbox, referral qualification, and refund-lease fixture coverage.
- Latest branch validation run `50858179199`: success on branch head `4d859d0d888d7d1f578510778ce268af96163538`. Changes after the staging deployment were documentation/validation-workflow only.
- Staging currently has no Telegram bot token, no scheduled triggers, and no production user data. Real Stars end-to-end validation remains pending creation of a bot in Telegram's dedicated test environment.
- Production `main`, Worker, and D1 remain unchanged.

## Release gates

- [ ] Candidate miner catalog, +8% upgrade progression, dynamic base pricing, 30% sale refund, and 4-hour cycle behavior explicitly approved.
- [ ] Coin inflation/sink policy explicitly approved. Current 180-day model still produces multi-million Coin balances; optional sinks do not guarantee inflation control.
- [ ] Telegram Stars tested with a bot created inside Telegram's dedicated test environment, using only the staging Worker and staging D1.
- [ ] iPhone Telegram Mini App test completed for RU/EN, shop, inventory, cycle claim, Auto-claim invoice, miner Stars invoice, and profile/leaderboards.
- [ ] Final branch commit SHA and both validation/staging Actions runs recorded.
- [ ] Separate production migration files reviewed and generated. Do not apply `0003_economy_test.sql` by filename or blindly reuse it; it is explicitly labelled TEST BRANCH ONLY.
- [ ] Exact release commit and rollout plan approved by the user.

## Pre-migration backup and baseline

Before any production D1 write:

1. Confirm production Worker name, D1 UUID, GitHub `main` SHA, deployed Worker version, current vars/secrets, and Cron schedule.
2. Create and verify a recoverable production D1 backup/export. Store it in a restricted location; never put user rows or secrets in GitHub.
3. Record row counts and aggregate invariants for:
   - `players` (count, total Coins, total Gems, total XP);
   - `inventory` and `miner_instances`;
   - `transactions` (count and totals grouped by asset/type);
   - `star_payments` (count grouped by status/currency);
   - `referral_profiles`, `referral_contribution_events`, `future_token_referral_rewards`;
   - `progress_event_outbox`, `snapshot_progress_events`, `xp_events`, `season_xp_events`, achievements and season rewards.
4. Record miner catalog values, active base levels, Auto-claim entitlements, active mining cycle timestamps, and active cycle rates.
5. Export the full rows needed for comparison. Aggregate counts alone are not sufficient to prove user progress preservation.

## Migration sequence — only after approval

1. Put the Mini App into a short maintenance/read-only window if required by the final runbook; do not discard incoming Telegram updates.
2. Verify a fresh backup and that the staging D1 is not being mistaken for production.
3. Apply only the separately reviewed production migration files, in the documented order. Never copy the staging database or synthetic staging rows into production.
4. The economy catalog/formula switch must preserve each unsettled cycle's pre-change rate. Do not recalculate or erase a cycle already in progress.
5. The Stars refund state migration must be additive and must not alter existing payment status, charge IDs, payment amounts, or transaction history.
6. Deploy the exact approved Worker commit only after schema readiness is verified.
7. Verify health, API responses, catalog values, active-cycle settlement, Stars webhook routing, and the absence of production-to-staging cross-bindings.

## Post-migration integrity checks

Compare against the captured baseline:

- [ ] Player count unchanged.
- [ ] Every user's Coins, Gems, XP, language, base level, Auto-claim flag and creation timestamp unchanged by migration.
- [ ] Inventory quantities and every miner instance/upgrade level unchanged.
- [ ] Transaction count and all historical transaction rows unchanged.
- [ ] Star payment rows, payloads, charge IDs, amounts, currencies and existing statuses unchanged.
- [ ] Referral relationships, contribution history and fixed future-token reward history unchanged.
- [ ] Snapshot, XP, season and achievement history unchanged.
- [ ] No duplicate claim, purchase, sale, Stars entitlement, or referral reward introduced.
- [ ] All pre-existing unsettled cycles retain their old effective hourly rate until settlement.
- [ ] No production bot webhook was pointed at the staging Worker; no staging bot token was attached to production.

## Rollback and recovery policy

This economy migration is **forward-recovery first**, not a destructive rollback:

- Never delete player rows, balances, miner instances, transactions, referral records, Snapshot events, or payment records to recover from a release issue.
- Never claw back Coins already earned under the new formula.
- Keep additive columns and historical data. Do not drop `mining_cycle_rate` or refund-state columns during an incident.
- If a defect is found, pause the affected purchase/upgrade/payment route with a narrowly scoped feature flag or deploy a reviewed forward fix. Preserve the active-cycle snapshot until every affected cycle is settled.
- Do not restore old miner catalog values while new-formula cycles are unsettled unless the Worker still honors the stored cycle-rate snapshot.
- For a payment/refund incident, reconcile by Telegram charge ID and the payment ledger. Never issue a second refund merely because a webhook was delivered twice.
- Restore a full D1 backup only as a last resort under an explicit incident decision; restoring it would roll back legitimate user actions after the backup and therefore requires a separate recovery/reconciliation plan.

## Monitoring window

For the first 24 hours after any approved production release, monitor:
- mining claim conflicts and duplicate settlement attempts;
- hourly Coin issuance and median / p90 balances by farm tier;
- miner/base purchase and sale success/error rates;
- Stars invoices, pre-checkout approvals, successful payments, refund_pending age, and refunds by charge ID;
- progress outbox pending/failed counts and Snapshot/referral projection lag;
- Worker exceptions, D1 errors, and webhook delivery failures.

No production synthetic purchases, test payments, or fake referral accounts. Use Telegram's dedicated test environment for payment tests.


## Verified preparation update — 2026-12-22 (supersedes stale baseline above)

- Current staging implementation branch head at the time of this note: `6899360ea4dfcf13a8f167b10f58807797fe93d1` (documentation-only commit after the verified code commit).
- Verified code commit: `d2852caafb9a5174c3852ede025474a3e35d37e2`.
- Validation run `51072883243`: success; 39 Python regression tests passed, including localization coverage.
- Staging run `51072883249`: success; all 23 named API smoke checks passed, including both Stars refund recovery scenarios. Temporary staging test key cleanup succeeded.
- Staging Stars tests use an injected mock Telegram API and synthetic staging accounts. They verify handler state transitions and ledger integrity, but they are **not** a live Telegram Stars charge/refund. No real Stars were spent.
- A dedicated Telegram test bot and test account exist; a live test Stars payment has not been completed. Do not purchase real Stars solely to satisfy this gate.
- Staging has the candidate economy catalog (7.2 / 23 / 71 / 202 / 458 Coins per hour). Production D1 still has the current catalog (3 / 18 / 65 / 200 / 450 Coins per hour). This difference is intentional and staging-only.
- Production `main` remains at `ca18439e8cb0194029dfea54766cacf52070b7f8`; the latest production Worker deployment remains `2026-12-22T11:18:16Z`. No production Worker deployment or D1 write was performed during this work.
- User confirmed the iPhone Telegram Mini App visual acceptance on 2026-12-22: RU/EN switching and the main screens displayed without errors. This does not certify a live Telegram Stars charge/refund; invoice/payment testing remains uncompleted.
- No merge, production migration, production deployment, or release approval is implied by these test results.


## Additional release hardening observations — 2026-12-22

- GitHub reports branch protection disabled for both `main` and `economy-test-implementation`. Before production rollout, enable appropriate protection for `main` (at minimum required CI checks and restrictions on direct pushes) and verify the resulting rules. No repository protection settings were changed during this audit.
- GitHub currently reports no open pull request for this staging work. The staging branch is divergent from `main` and includes test-only artifacts, including `migrations/0003_economy_test.sql`; do not merge the branch wholesale. A production release must be assembled from a separately reviewed, minimal set of production-safe changes and migrations.
- The user-confirmed visual pass covers RU/EN and primary screens only. It does not substitute for the dedicated Telegram Test Server Stars payment flow or the separate approval of the candidate economy and inflation policy.
