# Economy test implementation

**Branch:** `economy-test-implementation`  
**Status:** isolated implementation deployed to a separate staging Worker; staging API smoke tests are being automated.  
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
- The staging Worker has no `BOT_TOKEN` secret and no Cron schedules. Telegram webhook requests are disabled there.
- `ENVIRONMENT=staging` enables a synthetic test identity only when a short-lived secret-gated request header is present. The workflow generates the secret, stores it as a Worker secret, runs tests, and masks it from logs. Synthetic IDs are unique per workflow run; staging test accounts start with 100,000 test Coins.
- Public health endpoint: `/__staging/health` (read-only counts only). The protected test endpoint advances a synthetic user's mining cycle for manual-claim tests.
- No production player, transaction, referral, Snapshot, Telegram payment, or secret data was copied to staging.

## Validation

- A dedicated GitHub Actions workflow runs only syntax checks and tests. It does not run Wrangler or deploy.
- Python regression tests cover catalog non-regression, multiplier levels, upgrade pricing, base pricing, mature-farm income, active-cycle protection, and UI/server contract.
- Migration SQL was syntax-checked against a disposable in-memory SQLite schema with sample old-cycle data. The old effective rate was snapshotted before catalog updates, and claim-ready rows were left without an active-cycle snapshot.
- The validation-only GitHub Actions run for commit `b48c3454a48912ddf78a77b3ea953631d1488f6a` completed successfully: Worker syntax, Mini App syntax, and all Python regression tests passed.
- The staging API smoke test completed successfully on commit `b6353dcd172068499b7a63d967a42471ee86f0ed` (run `50850872709`). Verified: health/D1 binding, synthetic player creation, Coins purchase, miner upgrade, base upgrade, four-hour manual claim, and 30% sale refund. The synthetic test user ended with 99,884 test Coins and zero owned miner instances after sale.
- The migration was additionally executed against an in-memory SQLite fixture with one active legacy cycle and one claim-ready player; the old hourly rate was preserved and the claim-ready row was not given an active-cycle snapshot.
- A separate Cloudflare D1 staging database has been created. Its schema (35 application tables, 29 indexes, 2 triggers) and five-row miner catalog were copied from production structure/configuration only; no player or transaction data was copied. Migration `0003_economy_test.sql` was applied successfully, and the staging `d1_migrations` ledger records migrations 0001–0003 as applied to prevent accidental reapplication. Before the first API smoke test, staging verification showed 5 miners, 0 players, 0 transactions, 0 miner instances; the `mining_cycle_rate` column exists.
- The staging Worker was deployed successfully by GitHub Actions and its Cloudflare configuration was verified: D1 binding points to the staging UUID, only staging vars are present, no production Telegram bot token is attached, and there are no Cron schedules. A temporary `STAGING_TEST_KEY` secret is generated for each CI smoke run and replaced on the next run.

## Release blockers

1. Create or designate a separate staging D1 database and bind it only to a staging Worker.
2. Apply migration `0003_economy_test.sql` to that staging database once.
3. Exercise purchase, sale, miner upgrade, base upgrade, manual claim, Auto-claim, and overdue-cycle scenarios.
4. Verify balances, transaction counts, miner instance IDs, XP, referral history, and Snapshot records remain intact.
5. Review inflation and Coin-sink assumptions.
6. Obtain explicit approval before any production migration or deployment.
