# Progress Event Outbox — rollout plan

## Status — 2026-12-21
- Production D1 export completed before migration.
- Additive migration applied successfully to the production D1 database.
- Worker outbox consumer deployed and enabled with `PROGRESS_OUTBOX_ENABLED=1`.
- Cloudflare confirms the existing minutely Cron trigger is configured.
- The first pilot path is daily task claims. Other reward paths still use their existing direct projections and must be migrated in separate reviewed batches.
- The outbox currently contains zero events; no user reward or progress history was changed by the migration itself.

## Goals
- Persist progress events in the same D1 batch as the operation that grants Coins, XP, or equipment.
- Deliver each event to XP weekly totals, seasonal XP, Snapshot history, and referral contribution history.
- Make each destination idempotent using a stable source event key.
- Retry interrupted delivery without repeating a reward or creating duplicate progress records.
- Preserve all existing player, transaction, referral, Snapshot, and XP history.

## Files
- `migrations/0001_progress_event_outbox.sql`: additive DDL only.
- `docs/progress-event-outbox-rollout.md`: this rollout and validation plan.

## Migration preflight
Before applying:
1. Export/backup the production D1 database.
2. Confirm `xp_events`, `season_xp_events`, `players`, and `seasons` exist.
3. Confirm neither XP table already has a `source_event_key` column.
4. Confirm the migration has not already been applied. If columns already exist, do not rerun the ALTER statements; reconcile manually.
5. Record baseline counts for players, transactions, XP events, seasonal XP events, Snapshot events, referral contribution events, and future-token referral rewards.

The migration adds nullable source keys, partial unique indexes that ignore historical NULL values, and a new outbox table. It does not rewrite or delete historical rows.

## Event contract
Each outbox row represents one already-authorized business event:
- `telegram_id + event_key`: stable deduplication identity.
- `occurred_at`: source operation timestamp.
- `week_key` and `season_id`: period captured when the source operation occurs; delivery must not recalculate these later.
- `xp_amount`: XP to project into weekly and seasonal leaderboards.
- `snapshot_event_type`, metric and metadata: optional Snapshot projection.
- `referral_event_type` and metric: optional referral contribution projection.

The outbox row must be inserted in the **same D1 batch** as the source operation's balance/equipment update and financial ledger entry. Calling an enqueue helper after the reward batch is not sufficient to close the crash window.

## Delivery algorithm
1. Select a pending row or a processing row whose lease expired.
2. Atomically claim it by setting status=processing, incrementing attempts, and setting locked_until. Continue only if the conditional update changed one row.
3. Project XP using INSERT OR IGNORE into xp_events and season_xp_events with source_event_key. Use the captured week_key and season_id.
4. Project Snapshot using its existing UNIQUE(telegram_id,event_key) constraint.
5. Project referral contributions using the existing UNIQUE(source_event_key,contributor_id) constraint. Preserve current qualification rules and the fixed 500 + 500 future-token reward rules; do not change token economics.
6. Mark processed only after all requested projections succeed.
7. On failure, save a bounded error message and return the row to pending with a lease cleared. Retries are safe because every destination uses the same stable source key.

The consumer must never mint Coins, XP, Stars, or equipment. It only projects an already committed event into history/leaderboard tables.

## Worker rollout sequence
1. [Completed] Export production D1 and apply the additive migration.
2. [Completed] Verify new columns, indexes, table and unchanged baseline business-data counts.
3. [Completed] Deploy the bounded outbox consumer and enable the feature flag.
4. [Completed] Route daily task claims through the outbox in the same D1 batch as the claim and rewards.
5. [In progress] Observe the first real daily-task event and verify one-to-one delivery into XP, Snapshot and referral journals.
6. Migrate daily XP, achievements, mining claims, purchases/upgrades/sales, and sponsor approvals in separate reviewed batches.
7. Remove direct projection calls only after every path is covered and parity checks pass.

## Validation and rollback
- Test duplicate enqueue: one row for the same telegram_id/event_key.
- Test duplicate delivery: one weekly XP row, one seasonal XP row, one Snapshot row, and at most one referral contribution per contributor.
- Test interrupted delivery after each sink and confirm retry completes without duplicates.
- Test an event created before a week/season boundary and delivered after it; it must remain in the captured period.
- Compare all baseline financial balances and transactions before/after; the outbox must not alter them.
- Rollback means disabling outbox writes/draining. Do not drop the outbox table or source_event_key columns after production use; retain them for audit and replay safety.
- Never reverse player rewards as part of an outbox rollback.
