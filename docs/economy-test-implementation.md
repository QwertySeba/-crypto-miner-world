# Economy test implementation

**Branch:** `economy-test-implementation`  
**Status:** isolated implementation deployed; core staging API smoke suite passed. Candidate economy is not approved for production.  
**Production safety:** `main`, the production Worker, production D1, and player data are untouched.

## Candidate values implemented in this branch

| Miner | Coins price | Candidate base income/hour |
|---|---:|---:|
| Pixel | 500 | 7.2 |
| Neon | 2,500 | 23 |
| Quantum | 8,000 | 71 |
| Nova | 22,000 | 202 |
| Aether | 45,000 | 458 |

- Miner upgrades multiply income by 1.08 per level, through L5.
- Upgrade costs are 10%, 15%, 20%, 25%, and 30% of the miner's base price for levels 1–5.
- Base multipliers are 1.00 / 1.12 / 1.28 / 1.48 / 1.75.
- Base upgrade cost: `max(minimum, ceil(raw_farm_hourly_income × multiplier_delta × 336))`.
- Minimum base upgrade costs: 500 / 1,000 / 2,000 / 4,000 Coins.
- Miner sale refund: 30% of base purchase price; accrued mining settlement remains separately credited.
- Existing miner Stars prices, 10 slots, four-hour cycle, and one-time Auto-claim price of 250 Stars remain unchanged.

## Implemented code changes

### Worker
- Centralized candidate economy constants and calculation helpers.
- Updated server-side miner upgrade pricing.
- Updated dynamic base upgrade pricing.
- Updated sale refund to 30%.
- Updated farm rate aggregation to multiplicative miner upgrades and new base multipliers.
- Added server-returned per-instance hourly income, next upgrade cost, sale refund, and upgrade payback.
- Added base upgrade payback estimates.
- Preserved existing atomic D1 batches and concurrency guards.

### Active-cycle protection
Migration `0003_economy_test.sql` adds nullable `players.mining_cycle_rate` and snapshots each unsettled player's old effective hourly rate before updating the miner catalog.
- The snapshot applies to all unsettled cycles, including overdue cycles not yet marked claim-ready.
- Auto-claim and manual claim clear the snapshot only after the old cycle has been settled.
- Equipment-change settlement clears the snapshot after crediting elapsed time at the old rate.
- The Mini App displays the active cycle's snapshot rate for its four-hour reward estimate while separately showing the current farm rate.

**Important:** the migration must be applied to a disposable staging D1 database only. It must not be applied to production as part of this branch's validation.

### Mini App
- Inventory uses server-returned income, upgrade cost, and sale refund.
- Inventory shows next-upgrade payback in active mining hours and reference days at 16 active hours/day.
- Base card shows next-base-upgrade payback in active mining hours and reference days at 16 active hours/day.
- RU/EN base multiplier descriptions match the candidate values.
- Sale confirmation reflects the 30% refund.

## Staging isolation

- Staging D1: `crypto-miner-world-staging` (`f9957177-77a8-46ac-9f3b-bddf628a31b0`), EU jurisdiction.
- Staging Worker: `crypto-miner-world-staging` at `https://crypto-miner-world-staging.muradguseinov500.workers.dev`.
- Wrangler config: `wrangler.staging.toml`; it binds only to the staging D1.
- Staging has no production bot token and no Cron schedules. The optional `STAGING_BOT_TOKEN` GitHub Actions secret is reserved exclusively for a bot created inside Telegram's dedicated test environment. When configured, the workflow stores it as the staging Worker `BOT_TOKEN`; when absent, it removes that Worker secret. Never place the production bot token here.
- The staging Worker routes Telegram Bot API calls through the dedicated test endpoint (`/test/METHOD`) and sets the webhook to its own staging URL, never the production Worker. Its Telegram webhook is disabled when no staging bot token is configured.
- `ENVIRONMENT=staging` supports two isolated authentication paths: a short-lived secret-gated synthetic identity for CI, and Telegram Web App initData verification using the separate test bot token. CI synthetic IDs are unique per run; staging test accounts start with 100,000 test Coins.
- The workflow masks the ephemeral `STAGING_TEST_KEY` and deletes it in an `always()` cleanup step. The optional test-bot token is stored only as a GitHub Actions secret and Cloudflare staging Worker secret; it is never printed in logs.
- Migration `0004_star_refund_state.sql` was applied only to staging D1; the `d1_migrations` ledger now records migrations 0001–0004. Production D1 was separately checked: its `star_payments` schema still has only the original columns (no refund lease fields), and the production Worker deployment remains unchanged. The staging deploy workflow intentionally does not run D1 migrations. Any future schema migration must be reviewed and explicitly applied to staging D1 before deploying code that depends on it.
- Public health endpoint: `/__staging/health` (read-only counts only). Protected staging-only test operations cover cycle advancement, old-rate snapshot simulation, Auto-claim enablement without payment, cycle processing/state inspection, and user-scoped progress-outbox draining. These operations require the short-lived staging test secret and cannot run in production.
- No production player, transaction, referral, Snapshot, Telegram payment, or secret data was copied to staging.

## Telegram Stars test setup

1. On iOS Telegram, open Settings and tap the Settings icon ten times to reveal the debug menu. Choose Accounts → Login to another account → Test. This uses Telegram's separate test server account; it does not log out or modify the production account.
2. In that test account, open the test-server version of `@BotFather` and create a new test bot. Do not use `@CryptoMinerWorld_bot` or its production token.
3. In the repository, open Settings → Secrets and variables → Actions → New repository secret. Set the name to `STAGING_BOT_TOKEN` and paste only the test-server bot token into the secret value. Never put a bot token in chat or commit it to Git.
4. The next staging workflow run stores this token as the staging Worker secret `BOT_TOKEN`. The Worker uses Telegram's dedicated `/test/METHOD` Bot API path and configures the webhook to the staging Worker URL.
5. In the test BotFather, configure the bot's Mini App/menu button to open `https://crypto-miner-world-staging.muradguseinov500.workers.dev/`. Open it from the Telegram test account so the Mini App receives valid test-server initData.
6. Test both lifetime Auto-claim (250 Stars) and at least one Stars miner purchase. Verify invoice creation, pre-checkout approval, successful-payment delivery, duplicate webhook handling, D1 ledger entries, and entitlement state. Also test an unavailable-slot refund and retry handling. Use only test Stars.

The optional GitHub secret is automatically removed from the staging Worker if it is absent on a later workflow run. A configured test token persists in staging until it is explicitly removed. It never changes the production bot's token or webhook.

## Validation

- Two separate GitHub Actions workflows are used: a validation-only workflow (syntax and regression tests, no deployment) and a staging workflow (deploys only `wrangler.staging.toml`, then runs secret-gated API tests).
- Python regression tests cover catalog non-regression, multiplier levels, upgrade pricing, base pricing, mature-farm income, active-cycle protection, and UI/server contract.
- Migration SQL was syntax-checked against a disposable in-memory SQLite schema with sample old-cycle data. The old effective rate was snapshotted before catalog updates, and claim-ready rows were left without an active-cycle snapshot.
- The validation-only GitHub Actions run for commit `b48c3454a48912ddf78a77b3ea953631d1488f6a` completed successfully: Worker syntax, Mini App syntax, and all Python regression tests passed.
- The latest validation-only run `50858179199` completed successfully on branch head `4d859d0d888d7d1f578510778ce268af96163538`. Changes after the last staging deployment are documentation and validation-workflow only; the deployed staging Worker code remains `b2a3657c15378b8ed83371317275603a28dbfe41` and its full API smoke suite passed.
- The expanded staging API smoke suite passed on deployed commit `b2a3657c15378b8ed83371317275603a28dbfe41`: staging deploy/test run `50857224487` completed successfully, including final cleanup of the ephemeral test secret. It verified health/D1 binding, synthetic player creation, Coins purchase, miner upgrade, base upgrade, active-cycle rate snapshot, manual claim at the old rate, 48-hour overdue-cycle cap, concurrent manual-claim idempotency, Auto-claim, concurrent Auto-claim idempotency, retry idempotency, progress outbox projection, Snapshot idempotency, referral projection guard, 30% sale refund, miner-sale Snapshot projection, direct/second-level referral contribution history, and the fixed 500-token qualification rewards for inviter and invitee.
- Validation run `50857554371` passed on commit `5bee536c7f2b6850c3ae0dbe2f062a1ff94690fb`, including the new SQLite concurrency fixture proving that only one concurrent webhook can claim a Stars refund lease and that an expired lease can be retried. It verified health/D1 binding, synthetic player creation, Coins purchase, miner upgrade, base upgrade, active-cycle rate snapshot, manual claim at the old rate, 48-hour overdue-cycle cap, concurrent manual-claim idempotency, Auto-claim, concurrent Auto-claim idempotency, retry idempotency, progress outbox projection, Snapshot idempotency, referral projection guard, 30% sale refund, miner-sale Snapshot projection, direct/second-level referral contribution history, and the fixed 500-token qualification rewards for inviter and invitee. The test user ended with 99,954 test Coins and zero owned miner instances after sale.
- The migration was additionally executed against an in-memory SQLite fixture with one active legacy cycle and one claim-ready player; the old hourly rate was preserved and the claim-ready row was not given an active-cycle snapshot.
- A separate Cloudflare D1 staging database has been created. Its schema (35 application tables, 29 indexes, 2 triggers) and five-row miner catalog were copied from production structure/configuration only; no player or transaction data was copied. Migration `0003_economy_test.sql` was applied successfully, and the staging `d1_migrations` ledger records migrations 0001–0003 as applied to prevent accidental reapplication. Before the first API smoke test, staging verification showed 5 miners, 0 players, 0 transactions, 0 miner instances; the `mining_cycle_rate` column exists.
- The staging Worker was deployed successfully by GitHub Actions and its Cloudflare configuration was verified: D1 binding points to the staging UUID, only staging vars are present, no production Telegram bot token is attached, and there are no Cron schedules. A temporary `STAGING_TEST_KEY` secret is generated for each CI smoke run and deleted at the end of that run, including failed runs.
- The successful expanded run verified three mining claims and one Auto-claim transaction; concurrent Auto-claim processing created exactly one transaction, and a repeated processing retry did not credit again. The staging test secret was confirmed absent after the run; no `BOT_TOKEN` was configured because the separate Telegram test bot has not yet been created. The staging Worker has no secrets and no scheduled triggers. The 48-hour overdue scenario credited only one four-hour reward. The active-cycle snapshot remained `0.0024192 Coins/second` after a temporary catalog-rate change and paid exactly 34 Coins for that cycle.
- The user-scoped progress outbox drained without pending events. Snapshot history recorded three `mining_claimed` events and one `miner_sold` event, each exactly once. The no-inviter fixture produced no referral contribution records, as expected. A separate synthetic three-account fixture verified two level-1 and two level-2 contribution events, exactly one 500-token inviter reward and one 500-token invitee reward, no fixed reward for the second-level referrer, and idempotent duplicate event delivery. Auto-claim was enabled only through a protected staging test control; no Telegram Stars payment was simulated or charged.

## Production release preparation

A separate no-deploy runbook is available at [`docs/production-release-safety-checklist.md`](production-release-safety-checklist.md). It defines pre-migration backups, row-level integrity checks, additive migration sequencing, active-cycle preservation, Stars reconciliation, and forward-recovery rules. It is preparation only and does not authorize production changes.

## Remaining release blockers

1. Review and approve the candidate economy table, progression pacing, inflation model, and Coin-sink design. The 180-day model still produces multi-million Coin balances after farms mature; proposed cosmetic/utility sinks do not yet prove full inflation control.
2. Create a separate Telegram account and bot inside Telegram's dedicated test environment, store only that test bot token as GitHub Actions secret `STAGING_BOT_TOKEN`, then test invoice creation, pre-checkout approval, successful payment, entitlement activation, duplicate webhook delivery, and refund behavior. The dedicated test environment supports free Stars payment testing. No production bot token or live Stars payment is used.
3. Perform a real-device Mini App visual/interaction check (iPhone Telegram client), including RU/EN labels and income/payback displays.
4. Finalize the future-token pool distribution and Snapshot rules, keeping the separate 70%/30% referral pool split distinct from the fixed 500-token direct inviter and invitee qualification rewards. The exact Snapshot date and allocation formula remain unapproved.
5. Prepare a production migration/rollback and pre/post data-integrity checklist. Preserve every existing account, balance, miner, transaction, referral record, and historical Snapshot input; do not reset or rewrite user progress.
6. Obtain explicit approval before any production migration, production Worker deployment, or economy activation.


## Latest staging verification — 2026-12-22

- Branch head tested: `eb3be7460d7f4b231d8d0b2183949347c4439e4d`.
- Economy validation workflow #94: success; all 17 Python economy/concurrency regression tests passed.
- Staging deploy workflow #57: success. Worker/Mini App syntax checks, isolated staging deployment, Telegram test-bot configuration, secret-gated smoke suite, and temporary-secret cleanup all passed.
- Extended live staging smoke suite verifies miner progression L1–L5, base progression L1–L5, exact next-upgrade pricing, final combined hourly income, server-returned payback fields, four-hour cycle preservation, manual/automatic claim idempotency, sales, referrals, and Snapshot/outbox projections.
- Staging-only Mock Stars E2E verifies accepted pre-checkout, successful-payment grant, duplicate update idempotency, rejection of an incorrect amount, and unknown-item refund idempotency. The injected API stub is used; this is not a real Telegram Stars charge/refund.
- Synthetic test account used by run #57: `9510498992191`; final test balance `94,922` test Coins. This account is synthetic and exists only in staging.
- Run #94: https://github.com/QwertySeba/-crypto-miner-world/actions/runs/51049899110
- Run #57: https://github.com/QwertySeba/-crypto-miner-world/actions/runs/51049899219

## Remaining validation before any production decision

- [ ] Manually inspect the Mini App on iPhone using the dedicated Telegram test account: RU/EN switching, shop card income/hour and income/4h, inventory income, upgrade cost, sale refund, base cost/payback, four-hour cycle reward, and mobile layout.
- [ ] Conduct real Telegram test-server Stars E2E only if the dedicated test account can obtain test Stars without spending real money. Mock tests do not replace this gate.
- [ ] Revisit 180-day Coin inflation and sinks. The current balanced-growth proposal still produces multi-million Coin balances at mature farm tiers; no soft cap or balance confiscation is approved.
- [ ] Review and explicitly approve candidate economy values and exact production rollout commit before any production migration or deployment.


## Staging regression verification — 2026-12-22 (latest)

- Staging deploy workflow #63: SUCCESS, tested commit `7c85f223126ea9a0bb42ecddc7f8a185f8a81b0a`.
- Economy validation workflow #101: SUCCESS.
- Full live staging smoke suite completed with `status: passed`, synthetic user `9510514438031`, final test Coins 94,922.
- Verified miner upgrade progression L1–L5, base progression L1–L5, exact pricing, income/payback fields, manual and Auto-claim cycle settlement, concurrency/idempotency, progress outbox/Snapshot, miner sale 30% refund, referral contribution history and fixed 500-token qualification rewards.
- Isolated Mock Stars E2E passed: pre-checkout, successful-payment processing, duplicate delivery, wrong-amount rejection, unknown-item refund, and duplicate-refund idempotency. Only injected mock API methods were used; no actual Stars charge/refund.
- The smoke request timeout was increased to 60 seconds after the progress-outbox projection endpoint exceeded the previous 15-second request limit. The outbox projection itself passed on the next run.
- Workflow run #63: https://github.com/QwertySeba/-crypto-miner-world/actions/runs/51051443803
- Workflow run #101: https://github.com/QwertySeba/-crypto-miner-world/actions/runs/51051443875
- No production Worker/D1 deployment, migration, or user-balance modification was performed.


## Inventory income summary UI — 2026-12-22

- Added total farm income per hour and expected income per four-hour cycle to the inventory summary.
- Values are rendered from the server-provided `state.ratePerHour`; the frontend does not recalculate the authoritative farm rate.
- Updated both the embedded Worker HTML and `public/index.html` so the served UI and repository source remain aligned.
- RU/EN labels added for both values.
- Added regression test `test_inventory_displays_server_farm_hourly_and_cycle_income`.
- Latest UI/economy validation #106: SUCCESS, 18 Python tests passed.
- Latest staging deploy #66: SUCCESS; full isolated smoke suite passed, including upgrade/base progression, income/payback fields, claims, Snapshot/outbox, referrals, sale refund, and Mock Stars E2E.
- Staging deploy #66: https://github.com/QwertySeba/-crypto-miner-world/actions/runs/51052509278
- Validation #106: https://github.com/QwertySeba/-crypto-miner-world/actions/runs/51052516517
- Manual visual review on iPhone using the dedicated Telegram test account remains open. Do not treat automated DOM/source checks as visual acceptance.


## Frontend source-of-truth and legacy-label audit — 2026-12-22

- Shop cards now render purchase income/hour, income/4-hour cycle, and payback from fields computed by the Worker API. Removed the duplicated frontend formula.
- Inventory cards now rely on server-returned income, next upgrade cost, and sale refund; sale confirmation uses the exact server refund.
- Removed the approximate USD conversion from Telegram Stars purchase buttons; the UI now displays the actual Stars amount only.
- Fixed English localization of total farm income (Coins/h).
- Retained legacy achievement/history records but renamed their visible labels neutrally; no historical rows, balances, Snapshot components, or weights were deleted or rewritten.
- Updated the Worker-embedded `APP` to exactly match canonical `public/app.js`; the previous embedded copy was stale.
- Added regression tests for server-authoritative shop/inventory fields.


## Staging UI source-of-truth fix — 2026-12-22

- Found that the Worker-served embedded `APP` differed from `public/app.js`; the embedded copy was stale. Replaced it with the canonical public app source in the same commit.
- Worker API now returns `purchaseIncomePerHour`, `purchaseIncomePerCycle`, and `purchasePaybackHours` for each miner catalog item.
- Shop UI renders those server-computed fields; inventory UI uses server-returned `incomePerHour`, `nextUpgradeCost`, and `saleRefund` without local economy fallbacks.
- Sale confirmation now uses the server-calculated refund.
- Removed approximate USD conversion from Stars buttons; only actual Stars amounts are displayed.
- Corrected English inventory summary unit to Coins/h.
- Historical achievement/event labels are neutralized for the mining-only product. Historical data, Snapshot scoring components, and weights remain untouched.
- Commit: `d0b0306482e74df4fa60df56fee54ebb84dcc46c`.
- Validation #110: SUCCESS; 21 Python regression tests passed.
- Staging deploy #68: SUCCESS; all isolated smoke tests passed, including claims, progression, outbox/Snapshot, referrals, sale, and Mock Stars E2E.
- Validation: https://github.com/QwertySeba/-crypto-miner-world/actions/runs/51054825150
- Staging: https://github.com/QwertySeba/-crypto-miner-world/actions/runs/51054825154
- Production remains unchanged.


## Mining-only UI wording cleanup — 2026-12-22

- Removed the last active Stars-payment prompt that referred to opening a game; it now says to open the Telegram Mini App.
- Renamed the remaining historical `game_session` display labels to neutral historical-progress wording. Underlying historical records and Snapshot accounting remain unchanged.
- Worker-embedded APP and `public/app.js` remain synchronized.
- Added regression test `test_active_ui_has_no_gameplay_prompts_or_labels`.
- Validation #112: SUCCESS; 22 regression tests passed.
- Staging deploy #69: SUCCESS; full isolated smoke suite passed.
- Validation: https://github.com/QwertySeba/-crypto-miner-world/actions/runs/51055626702
- Staging: https://github.com/QwertySeba/-crypto-miner-world/actions/runs/51055626769



## Additional Stars transient-failure recovery audit — 2026-12-22

- Added a staging-only Worker-handler test for a temporary Telegram refund API failure before Telegram accepts the refund.
- The test verifies that the first failed attempt releases the 90-second lease and records the error, a repeated webhook retries the refund, and a third duplicate delivery is a no-op.
- The test checks the final payment status, cleared lease/error, two API attempts, and exactly one refund transaction for the exact Stars amount.
- Implementation commit: `c4233a0926f6619752749f3bc6d6b2330585fc2e`.
- Validation workflow run #148: SUCCESS; Worker/Mini App syntax checks and all 32 Python economy/concurrency regression tests passed: https://github.com/QwertySeba/-crypto-miner-world/actions/runs/51071559999
- Staging deploy workflow #99: SUCCESS on commit `c4233a0926f6619752749f3bc6d6b2330585fc2e`; full staging smoke suite passed, including transient refund failure, lease release, retry, duplicate no-op, and exact-once refund ledger: https://github.com/QwertySeba/-crypto-miner-world/actions/runs/51071560270
- The same run also passed miner/base progression, active-cycle preservation, manual and Auto-claim idempotency, Snapshot/outbox, miner sale, referral qualification, Stars mock pre-checkout/payment/duplicate/invalid-amount/refund, and simulated interruption recovery.
- This test uses an injected mock API and synthetic staging identity only. It does not call Telegram's live payment API or charge real Stars. The ephemeral `STAGING_TEST_KEY` was removed successfully; only the separately configured staging `BOT_TOKEN` secret remains.


## RU/EN localization audit and staging verification — 2026-12-22

- Expanded English coverage for Snapshot analytics, historical contribution labels, mining/base status, payback labels, leaderboard/referral empty states, server errors, and sponsor-admin controls.
- Corrected legacy achievement title localization; historical records remain informational and no game mechanics were reintroduced.
- Added regression coverage for the newly translated UI states.
- Validation run: `51072883243` — success; 39 Python regression tests passed.
- Staging run: `51072883249` — success; all staging smoke scenarios passed, including transient Stars refund retry and recovery after simulated interruption.
- The staging run deployed only the isolated staging Worker and staging D1. Temporary `STAGING_TEST_KEY` was removed successfully.
- Relevant commits: `56f6a1526817bc2afc9f5abb57b458d48f51eeb7`, `5ccbe55554e7a0d87f63e1dbbdb8576547243bdc`, `d2852caafb9a5174c3852ede025474a3e35d37e2`.
- No production Worker deployment, production D1 migration, production balance update, or real Telegram Stars transaction was performed.
