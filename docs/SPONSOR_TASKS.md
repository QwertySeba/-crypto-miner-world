# Sponsor Tasks

Crypto Miner World supports a separate sponsor-task catalog stored in D1.

## Task fields

- `task_id`: unique lowercase ID, 3–48 characters.
- `sponsor_name`, `title`, `description`.
- `task_type`: `telegram_subscription`, `social_follow`, `website_visit`, `app_install`, `registration`, or `custom`.
- `verification_type`: `telegram_member` (automatic Telegram membership check) or `manual_review` (claim waits for an administrator).
- `verification_target`: Telegram channel username/chat ID for `telegram_member`.
- `link_url`: optional HTTPS destination.
- `reward_coins`, `reward_xp`.
- `starts_at`, `ends_at`: optional Unix timestamps in seconds.
- `max_claims`: optional total cap counting pending and approved claims.
- `status`: `draft`, `active`, or `paused`.

New tasks default to `draft`; explicitly set `active` to publish them.

## Administrator access

Set the Worker variable `SPONSOR_ADMIN_IDS` to a comma-separated list of trusted Telegram numeric user IDs. The API checks the ID from verified Telegram Mini App initData; it does not trust a client-supplied ID.

The game profile shows the Telegram account ID. The sponsor administration endpoints return HTTP 403 until the variable contains the administrator's ID.

## API

All endpoints require the standard `X-Telegram-Init-Data` header from the authenticated Mini App.

- `GET /api/sponsor-tasks`: active tasks and the current player's claim state.
- `POST /api/sponsor-tasks`: claim a task with JSON `{"task_id":"..." }`.
- `GET /api/admin/sponsor-tasks`: list tasks (administrator only).
- `POST /api/admin/sponsor-tasks`: create a task (administrator only).
- `GET /api/admin/sponsor-tasks/review`: list pending manual-review claims.
- `POST /api/admin/sponsor-tasks/review`: approve or reject a claim.

Create-task JSON example:

```json
{
  "task_id": "partner_channel_january",
  "sponsor_name": "Partner",
  "title": "Subscribe to our Telegram channel",
  "description": "Join the partner's official channel.",
  "task_type": "telegram_subscription",
  "verification_type": "telegram_member",
  "verification_target": "@partner_channel",
  "link_url": "https://t.me/partner_channel",
  "reward_coins": 100,
  "reward_xp": 25,
  "max_claims": 500,
  "status": "active"
}
```

For manual review, set `verification_type` to `manual_review`. Claims stay pending until an administrator posts `{"task_id":"...","telegram_id":"...","decision":"approve"}` or `decision` = `reject`.

## Important

- For automatic Telegram checks, the game bot must be an administrator of the sponsor channel so Telegram's `getChatMember` can verify members reliably.
- A claim is unique per Telegram account and task.
- Coins and XP are credited only after automatic verification or administrator approval.
- Never put sponsor credentials, bot tokens, or payment secrets in task descriptions or client-side code.
