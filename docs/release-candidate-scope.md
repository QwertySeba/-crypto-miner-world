# Production release candidate — mining-only scope

Date: 2026-12-22

## Base and isolation

- Base: `main` at `ca18439e8cb0194029dfea54766cacf52070b7f8`.
- Candidate branch: `release-candidate-mining-only`.
- This branch is based directly on production `main`; it does not merge or cherry-pick the 163-commit staging/economy branch.
- The production deploy workflow is scoped to pushes on `main`. This candidate has its own validation-only workflow and no deploy step.
- No production Worker deployment, D1 migration, Telegram payment, or user-row mutation was performed while preparing this candidate.

## Included change

- Durable, leased retry handling for failed/uncertain Telegram Stars miner refunds.
- Reconciliation of Telegram's `CHARGE_ALREADY_REFUNDED` response to prevent duplicate ledger refunds.
- Unknown miner-item payment refunds use the same guarded refund path.
- Additive migration `0003_star_refund_state.sql` adds refund attempt/lease/error/timestamp fields and a partial index. It does not update or delete existing payment/user rows.
- A focused regression test verifies the migration preserves an existing payment row and that refund retry guards are present in the Worker.
- RU/EN interface localization and the mining income/payback presentation are transferred from staging into the release candidate UI.
- Worker profile response now exposes per-miner hourly income, four-hour income, upgrade payback, purchase payback, and base-upgrade payback using the **existing production economy**: base multipliers 1.00/1.10/1.25/1.45/1.70, +1.5 Coins/hour per miner upgrade level, existing upgrade costs, and 25% miner sale refund. No candidate economy prices or multipliers are included.
- A validation-only GitHub Actions workflow runs JavaScript syntax checks and Python regression tests. It does not deploy.

## Explicitly excluded

- Candidate mining economy prices/income, base multipliers, miner upgrade economics, and the economy-test migration `0003_economy_test.sql`.
- Staging-only authentication, test keys, mock Stars endpoints, synthetic test users, staging Worker/D1 configuration, and test-bot wiring.
- Any changes to real balances, historical progress, miner inventory, referrals, transactions, or user accounts.
- Automatic production deployment or production D1 migration.

## Required before any production rollout

1. Run and review this branch's validation workflow.
2. Review the Worker diff and migration against the live production D1 schema.
3. Take and verify a production D1 backup; confirm migration rollback/forward-recovery procedure.
4. Verify webhook duplicate delivery, refund retry, already-refunded reconciliation, and ledger uniqueness with a dedicated Telegram Test Server flow or an approved equivalent. No real Stars purchase is required for the current staging evidence.
5. Protect `main` with required checks and restrict direct pushes.
6. Obtain explicit user approval for the exact production migration and deployment. This document and branch do not grant that approval.

## Important scope note

The user visually accepted the staging Mini App RU/EN experience on iPhone. The candidate now carries the reviewed RU/EN UI and income/payback display while preserving production economy values. This branch is still not a complete release of every staging change; full production rollout remains subject to review and explicit approval.
