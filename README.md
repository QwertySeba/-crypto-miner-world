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
