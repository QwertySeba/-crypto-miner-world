# Season system — Crypto Miner World

## Current implementation

- Seasons are recurring **30-day** competitions.
- The Worker creates the first active season automatically when settlement runs and no season exists; users do not need an administrator to activate it manually.
- Season scoring uses server-recorded XP deltas in `season_xp_events`, scoped by `season_id`. Lifetime XP is not copied into a new season.
- The authenticated `GET /api/season` endpoint returns active season metadata, Top 100, the caller's rank/score, and any season rewards.
- Season settlement runs from scheduled Worker events and the season endpoint.
- When a season expires, the Worker closes it and creates the next 30-day season. It does not reset Coins, Gems, lifetime XP, inventory, miners, or upgrades.
- Ranking is by season XP descending, with Telegram ID as a stable tie-breaker.
- The Top 3 receive season badge/title reward codes recorded in `season_rewards`; season rewards do not issue Coins.

## Scheduled jobs

The Worker uses these Cloudflare Cron triggers (UTC):

| Cron | Purpose |
|---|---|
| `* * * * *` | Process mining cycles, bot notifications, and progress outbox |
| `0 0 * * *` | Daily season settlement safety check |
| `0 18 * * *` | Queue daily Coin statistics and notifications |
| `5 0 * * 1` | Weekly XP reward settlement |
| `0 0 1 * *` | Monthly referral leaderboard settlement |

Weekly Coins rewards remain separate from season rewards: **5,000 Coins** total, split **2,500 / 1,500 / 1,000**. Monthly referral Coins rewards are also separate.

## Data model

- `seasons`: season identifier, title, UTC start/end timestamps, status, creation time.
- `season_xp_events`: server-recorded XP deltas by season and player.
- `season_rewards`: unique season/player reward ledger.
- `progress_event_outbox`: durable progress events used to update season XP and other progress ledgers.

## Safety requirements

- Never accept season XP directly from the client.
- Keep XP events scoped to the active `season_id`.
- Make rollover and reward settlement idempotent.
- Never alter player balances, lifetime XP, inventory, miner upgrades, weekly XP events, or weekly reward records during season rollover.
- Preserve all historical season events and reward records.
