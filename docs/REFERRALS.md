# Referral system — Crypto Miner World

## Monthly referral leaderboard

- Monthly prize pool: **5,000 Coins**.
- Top 3 payouts: **2,500 / 1,500 / 1,000 Coins**.
- Ranking metric: distinct referred players with at least one confirmed qualifying contribution during the current UTC calendar month.
- Qualifying monthly activity events are `miner_upgrade`, `base_upgrade`, and `mining_claim`.
- Monthly settlement calculates the previous UTC calendar month. It runs on the first day of each month at **00:00 UTC** and can also be invoked by the authenticated referrals endpoint.
- Payouts are idempotent through the unique `monthly_referral_rewards(month_key, telegram_id)` ledger. The balance update and transaction record are guarded by the ledger insertion.

## Referral link and attribution

- Each player receives a unique referral code.
- Link format: `https://t.me/CryptoMinerWorld_bot?startapp=r_CODE`.
- The signed Mini App `start_param` is read only after Telegram `initData` HMAC validation.
- Attribution is stored server-side and is first-touch/immutable after profile creation. The client cannot submit a referrer Telegram ID.
- Self-referrals are rejected.

## Future-token direct referral rewards

These rewards are separate from the monthly Coins leaderboard:

- A qualified direct inviter receives **500 future tokens**.
- The directly invited user receives a separate **500 future tokens**.
- No fixed 500-token bonus is granted for second-level referrals.
- Qualification requires a valid direct attribution, the invited player’s first miner purchase, and a first confirmed qualifying action (miner upgrade, base upgrade, mining claim, or approved sponsor task).
- Rewards are recorded in `future_token_referral_rewards` and are not an immediate Coins or token payment. They are intended for the future Token Snapshot process.

The approved 70% / 30% referral-pool allocation is a separate future-token distribution rule; it must not be confused with these fixed direct-referral bonuses or monthly Coins prizes.

## Storage

- `referral_profiles`: referral code and immutable `referred_by` attribution.
- `referral_contribution_events`: confirmed contribution history for referral levels 1 and 2.
- `future_token_referral_rewards`: fixed future-token inviter/invitee reward ledger.
- `monthly_referral_rewards`: monthly Coins payout ledger.
- Existing balances, referral history, and historical game data are not reset.

## API and UI

- Authenticated `GET /api/referrals` returns the personal link, total referrals, current-month active referrals, own rank, Top 100, monthly payout split, contribution counts, and fixed future-token reward history.
- The Rating page includes the referral panel and Telegram share action.
- Weekly, seasonal, power, XP, and referral leaderboards remain separate.

## Safety and anti-abuse

- Referral attribution is server-side and cannot be changed by client input.
- Monthly activity is based on confirmed server-recorded contribution events, not client-reported actions.
- Fixed direct rewards are unique per invited user and reward role.
- Monthly Coins payouts are protected by the unique month/player ledger.
- Existing accounts, balances, transactions, and referral history must be preserved during changes.
