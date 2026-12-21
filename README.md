# Crypto Miner World

Telegram Mini App — original pixel-art mining tycoon prototype. This game simulates mining power; it does not perform real cryptocurrency mining or promise real-money payouts.

## Stack
- Telegram Mini Apps
- Cloudflare Workers + D1
- HTML, CSS and JavaScript

## Setup
1. Create a Cloudflare D1 database named `crypto-miner-world`.
2. Replace `REPLACE_WITH_D1_DATABASE_ID` in `wrangler.toml` with its UUID.
3. Apply the schema: `npx wrangler d1 execute crypto-miner-world --file=./schema.sql --remote`.
4. Add the bot token as a Worker secret: `npx wrangler secret put BOT_TOKEN`. Never commit the token.
5. Deploy: `npx wrangler deploy`.
6. Set the deployed URL as the Telegram Mini App URL.

## Core 0.1
Telegram initData validation, starter Coins, player profile, one miner type, three rack slots, server-side purchases and D1 persistence. Without Telegram the page runs in demo mode and does not persist progress.
