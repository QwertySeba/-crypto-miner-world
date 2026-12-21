# Season System — Crypto Miner World

## Status
Design baseline for implementation. This document does not change the live game or player balances.

## Goals
- Add a recurring competitive season without resetting lifetime XP, Coins, Gems, miners, upgrades, or inventory.
- Keep weekly leaderboard rewards independent from season rewards.
- Make season scoring auditable and duplicate-safe.
- Use the existing D1 database and Cloudflare Worker; no paid services.

## Season rules (initial defaults)
- Duration: 30 days.
- First season: Season 01, starts only when the feature is deployed and an administrator activates it. Do not backdate the season or count historic XP.
- Season score: XP earned during the active season, recorded as XP deltas. Existing lifetime XP is not copied into season score.
- Eligible XP sources: all existing server-side XP awards (purchases, upgrades, daily tasks, Pixel Tap and any future server-authorized XP award). Never accept season XP from the client.
- Ranking: descending season XP; ties resolved by earlier timestamp reaching that score, then stable Telegram ID ordering.
- Display: Top 100, current player's rank and score, season number, start/end timestamps, time remaining, and season status.
- Player progress: season rollover resets only the season score by moving to the next season. Lifetime XP and all assets remain untouched.

## Rewards
- Keep the existing weekly pool (5,000 Coins: 2,500 / 1,500 / 1,000) unchanged.
- Season rewards initially use non-economic rewards only: exclusive season badge/title for the Top 3. This avoids increasing Coins issuance until the season economy is measured.
- Persist season payouts in a unique season/player ledger so the same player cannot receive a season reward twice.
- A later change may add a Coin pool only after explicit approval of the amounts.

## Data model
- seasons: season_id, title, starts_at, ends_at, status, created_at.
- season_xp_events: event_id, season_id, telegram_id, amount, created_at; index by season/player.
- season_rewards: season_id, telegram_id, rank, reward_code, granted_at; unique season/player.
- All timestamps are UTC Unix seconds. Season status values: scheduled, active, completed.

## Backend behavior
1. Add XP deltas in the same server-side database transaction path as the existing XP update, or via a carefully scoped D1 trigger that references the one active season.
2. Expose an authenticated read-only GET /api/season route returning active season metadata, Top 100, and the caller's own rank/score.
3. Add an idempotent settlement function. On rollover it closes the previous season, grants Top-3 badge/title rewards once, and activates the next season.
4. Invoke settlement from the season endpoint and a scheduled Worker event. Settlement must be safe under concurrent requests.
5. Never alter Coins, Gems, inventory, miner upgrades, lifetime XP, weekly XP events, or weekly reward records during season rollover.

## UI
- Add a season panel to the Rating page: season label, countdown, progress/rank, and Top 100.
- Keep the existing weekly/lifetime/power leaderboards and their 5,000-Coin weekly pool intact.
- Clearly label season points as XP earned during this season, not lifetime XP.
- Show a season badge/title after settlement.

## Acceptance checks
- New XP increases season score only while a season is active.
- Existing lifetime XP does not become season XP on first activation.
- Season score is isolated by season_id.
- Rollover does not change player Coins, Gems, inventory, miner power, or lifetime XP.
- A player can receive at most one season reward per season.
- Weekly reward settlement continues unchanged.
- API rejects requests without valid Telegram init data.