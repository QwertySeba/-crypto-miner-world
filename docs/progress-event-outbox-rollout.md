# Progress Event Outbox — rollout plan

## Status — 2026-12-21

- Production D1 export completed before migration.
- Additive migration applied successfully to the production D1 database.
- Worker outbox consumer deployed and enabled with `PROGRESS_OUTBOX_ENABLED=1`.
- The existing minutely Cron trigger is configured and is used by the consumer; no duplicate trigger was added.
- All currently identified player-progress reward paths are integrated. Each source event is enqueued in the same D1 batch as its primary balance, equipment, claim, or payment-ledger operation.
- The consumer remains projection-only: it does not mint Coins, XP, Stars, or equipment.
- The outbox was empty at the last read-only inspection because no qualifying player action had occurred after the feature was enabled. A real event must be observed before claiming end-to-end production parity.
- No player balances, reward amounts, miner prices, or token economics were changed by this rollout.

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

## Integrated source events

All of the following are now routed through the outbox when the feature flag is enabled:

| Source operation | XP projection | Snapshot | Referral contribution |
|---|---:|---|---|
| Daily task claims | 10 XP | Yes | Yes |
| Daily XP award | 5 XP | No | No |
| Achievement unlock | Achievement reward XP | Yes | No |
| Manual mining claim | No | Yes | Yes |
| Auto-claim mining cycle | No | Yes | Yes |
| Mining settlement before equipment change | No | Yes | No |
| Miner purchase with Coins | 30 XP | Yes | Yes |
| Miner purchase with Telegram Stars | No | Yes | Yes |
| Miner upgrade | 40 XP | Yes | Yes |
| Base upgrade | No | Yes | Yes |
| Miner sale | No | Yes | No |
| Social task reward | 25 XP | Yes | Yes |
| Sponsor task auto-approval | Configured reward XP | Yes | Yes |
| Sponsor task manual approval | Configured reward XP | Yes | Yes |
| Qualified direct referral rewards | No | Two beneficiary events | No |

For qualified referrals, the fixed 500 future-token reward for the inviter and the separate 500 welcome reward for the invited player remain unchanged. These are future-token records, not current Coins or spendable tokens. The two resulting Snapshot events are also queued atomically with the reward records.

Direct projection fallbacks remain in the Worker only for the explicit case where `PROGRESS_OUTBOX_ENABLED` is disabled. With the production flag enabled, source handlers do not also write the same projections directly. The outbox consumer calls the existing projection helpers as its idempotent sinks.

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
5. [Completed] Route daily XP and achievement events through the outbox.
6. [Completed] Route mining claims, Auto-claim and equipment-change settlements through the outbox.
7. [Completed] Route miner purchases (Coins and Stars), miner upgrades, base upgrades, and miner sales through the outbox.
8. [Completed] Route social task rewards and sponsor task auto/manual approvals through the outbox.
9. [Completed] Route the inviter and invitee Snapshot events created by qualified direct referrals through the outbox.
10. [Pending live observation] Observe the first naturally occurring post-deployment event and verify one-to-one delivery into each requested projection. Do not create synthetic reward events in production just to test the queue.

## Validation and rollback

- SQL `EXPLAIN` checks succeeded for the new mining, equipment, social-task, sponsor-task, and qualified-referral outbox insert statements. The daily XP, achievement and daily-task pilot statements were also validated during their rollout.
- GitHub Actions deployments #345 through #349 completed successfully, including `node --check worker.js`, Worker deployment, and BOT_TOKEN configuration.
- Read-only checks confirmed the feature flag is enabled in the deployed Worker. The existing minutely Cron remains configured.
- Test duplicate enqueue: one row for the same telegram_id/event_key.
- Test duplicate delivery: one weekly XP row, one seasonal XP row, one Snapshot row, and at most one referral contribution per contributor.
- Test interrupted delivery after each sink and confirm retry completes without duplicates.
- Test an event created before a week/season boundary and delivered after it; it must remain in the captured period.
- Compare all baseline financial balances and transactions before/after; the outbox must not alter them.
- Rollback means disabling outbox writes/draining. Do not drop the outbox table or source_event_key columns after production use; retain them for audit and replay safety.
- Never reverse player rewards as part of an outbox rollback.
