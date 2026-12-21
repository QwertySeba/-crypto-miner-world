# Referral leaderboard — Crypto Miner World

## Approved rules
- Monthly prize pool: 5,000 Coins.
- Top 3 payouts: 2,500 / 1,500 / 1,000 Coins.
- Ranking metric: active referred players during the UTC calendar month.
- An active referral is a player attributed to one referrer who completed at least one valid Pixel Tap round during that month.
- A referred Telegram account can have only one referrer. Self-referrals are rejected.
- Referral attribution is first-touch and immutable after the referral profile is created.
- Monthly settlement runs at 00:00 UTC daily and is idempotent through the unique month/player reward ledger.

## Referral link
- Each player receives a unique referral code.
- Link format: https://t.me/akciomania_bot?startapp=r_CODE
- Telegram's signed Mini App start_param is read only after initData HMAC validation.
- Attribution is stored server-side; the client cannot submit a referrer Telegram ID.

## Storage
- referral_profiles: player referral code and immutable referred_by attribution.
- monthly_referral_rewards: monthly payout ledger with unique (month_key, telegram_id).
- Existing balances and previous game data are not reset.

## API and UI
- Authenticated GET /api/referrals returns personal link, total referrals, current-month active referrals, own rank, Top 100 and payout split.
- The Rating page includes the referral panel and Telegram share action.
- Existing weekly and seasonal leaderboards remain separate.

## Safety / anti-abuse
- Only completed server-recorded Pixel Tap rounds count as activity.
- Duplicate referrals, self-referrals, and changing a referrer after first attribution are prevented.
- Payouts are granted once per referrer per month; Coins and transaction history are updated together in a D1 batch after ledger insertion.
