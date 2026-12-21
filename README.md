# Crypto Miner World

Telegram Mini App — original pixel-art mining tycoon prototype. This game simulates mining power; it does not perform real cryptocurrency mining or promise real-money payouts.

## Stack
- Telegram Mini Apps
- Cloudflare Workers + Static Assets
- Cloudflare D1 (database created in the EU)
- GitHub Actions for deployment

## GitHub setup (one-time)
Open **Settings → Secrets and variables → Actions** in this repository.

Add repository secrets:
- `CLOUDFLARE_API_TOKEN` — Cloudflare API token with permission to edit Workers Scripts for this account.
- `BOT_TOKEN` — token from BotFather for your Telegram bot.

Add repository variable:
- `CLOUDFLARE_ACCOUNT_ID` = `54a881eb62a72a7244cfb93802b9134d`

After saving, each push to `main` deploys the Worker and static assets and sets the Telegram bot token as a Worker secret. You can also run the workflow manually from the Actions tab.

## Database
D1 database `crypto-miner-world` has already been created in the EU and the schema has been applied. Database ID is configured in `wrangler.toml`.

## Core 0.1
Telegram initData validation, starter Coins, player profile, one miner type, three rack slots, server-side purchases and D1 persistence. Without Telegram the page runs in demo mode and does not persist progress.

## Public Roadmap — Token Snapshot

Crypto Miner World is preparing a future Token Snapshot. The exact snapshot date, token allocation formula, and token supply are not announced yet. Coins remain an in-game currency until a separate token launch and distribution process is formally announced.

### Direct referral rewards

- **Inviter:** 500 future tokens for each qualified direct invitee.
- **Invited player:** 500 future tokens for joining through a valid direct referral.
- **Second-level referrals:** no fixed 500-token reward.

A direct referral qualifies after the invited player registers through the referral link, installs their first miner, and completes their first in-game action. Duplicate, cancelled, invalid, or suspicious activity may be excluded. Each player can have only one direct inviter.

These are planned future token rewards recorded for the Token Snapshot process, not instant payouts. The exact snapshot date, token allocation process, and any additional rules remain subject to a separate announcement.

### Snapshot accounting — in preparation

The database foundation includes a referral contribution ledger designed to preserve source-event attribution, beneficiary, contributor, referral level, event type, timestamp, and review status. The ledger records raw verified contribution events; it does not calculate token amounts or issue tokens. The final scoring formula and snapshot date remain subject to a separate announcement.

