# Crypto Miner World

**Crypto Miner World** — Telegram Mini App о развитии собственной майнинг-фермы. Проект использует внутриигровую экономику и симулирует майнинг: он не выполняет реальную добычу криптовалюты и не обещает денежные выплаты.

## Текущая игровая модель

- Развитие фермы и базы с сохранением аккаунта и прогресса в Cloudflare D1.
- Пять классов оборудования: Common, Rare, Epic, Legendary и Mythic.
- До 10 установленных майнеров на ферме; каждый майнер можно улучшить до 5-го уровня.
- Пять уровней базы: Basic, Neon Lab, Quantum Base, Titan Core и Galactic Empire.
- Бонус доходности от уровня базы: 0%, +10%, +25%, +45% и +70%.
- Майнинг начисляется четырёхчасовыми циклами. Награда фиксируется сервером, а состав фермы и уровень базы не меняют доход уже завершившегося цикла.
- Coins — внутриигровая валюта. Gems и будущий Token учитываются отдельно.
- Auto-claim — отдельная пожизненная покупка за 250 Telegram Stars, без автопродления. Покупка майнера не открывает Auto-claim.
- Ежедневные, социальные и спонсорские задания, достижения, сезоны, рейтинги и реферальная система.

## Спонсорские задания

Спонсорские задания поддерживают автоматическую проверку подписки в Telegram и ручную модерацию. Для защиты экономики действуют ограничения:

- до 50 000 Coins и 1 000 XP на одного участника;
- до 1 000 участников в активном задании;
- общий бюджет активного задания — до 1 000 000 Coins и 100 000 XP.

## Прямые реферальные награды

- **Пригласивший:** 500 будущих токенов за каждого квалифицированного прямого приглашённого.
- **Приглашённый:** отдельные 500 будущих токенов за присоединение по действительной прямой ссылке.
- **Второй уровень:** фиксированного бонуса 500 токенов нет.

Прямой реферал квалифицируется после регистрации по реферальной ссылке, установки первого майнера и первого подтверждённого действия: улучшения майнера или базы, получения награды за майнинг либо выполнения спонсорского задания. Один игрок может иметь только одного прямого пригласившего. Дубли, отменённые, недействительные и подозрительные действия могут быть исключены.

Эти суммы учитываются для будущего Token Snapshot и не являются мгновенной выплатой.

## Future Token Snapshot

Дата Snapshot, формула распределения и параметры будущего токена пока не объявлены. При подготовке Snapshot предполагается учитывать подтверждённый вклад и исторический прогресс: развитие аккаунта, майнеры и их улучшения, уровень базы, майнинговые циклы, достижения, задания, сезоны, рейтинги и рефералов.

Coins остаются внутриигровой валютой до отдельного официального запуска токена. Исторические записи прежних игровых режимов сохраняются для непрерывности истории аккаунтов, но сами игровые режимы и их маршруты больше не входят в активный продукт.

## Stack

- Telegram Mini Apps
- Cloudflare Workers
- Cloudflare D1
- GitHub Actions

## GitHub setup

Открой **Settings → Secrets and variables → Actions** в этом репозитории.

Repository secrets:
- `CLOUDFLARE_WORKERS_API_TOKEN` — Cloudflare API token для проверки и деплоя Worker Scripts.
- `BOT_TOKEN` — токен Telegram-бота от BotFather.

Repository variable:
- `CLOUDFLARE_ACCOUNT_ID` — Cloudflare Account ID.
> Важно: не удаляйте и не заменяйте прежний `CLOUDFLARE_API_TOKEN`, пока не создан и не проверен новый backup, зашифрованный новым ключом. Он может требоваться для расшифровки уже созданного резервного артефакта.

После настройки GitHub Actions может разворачивать Worker и обновлять его секреты при push в `main`. Также workflow можно запускать вручную из вкладки Actions.

## Database

D1 database: `crypto-miner-world`. Схема и исторические данные хранятся в Cloudflare D1. Изменения продукта не должны сбрасывать аккаунты, балансы, историю транзакций, реферальные записи или подтверждённый Snapshot-прогресс.


## Telegram Stars: terms and payment support

- Before opening a Stars invoice, the Mini App displays the purchase terms and requires an explicit checkbox confirmation.
- Each invoice stores the accepted terms version and timestamp; pre-checkout rejects invoices without current acceptance.
- In the bot chat, \`/terms\` displays the purchase terms and \`/paysupport\` provides the configured administrator contact.
- Users can send a support description with \`/paysupport <description>\`; the bot forwards it to the configured \`SPONSOR_ADMIN_IDS\`.
- Telegram Support cannot resolve purchases made through this bot; payment questions are handled by the Crypto Miner World developer.


## Future referral token pool

The future referral pool is separate from the fixed 500-token inviter and invitee bonuses for a qualified direct referral. The approved pool split is 70% for level 1 and 30% for level 2. The pool size, allocation formula within each level, and Snapshot date remain unannounced; no token allocation is calculated or promised by the current UI.


## Current mining economy

The active 2x mining economy is live in production:

| Miner | Price | Income per hour |
| --- | ---: | ---: |
| Common | 1,000 Coins | 6 Coins |
| Rare | 5,000 Coins | 36 Coins |
| Epic | 16,000 Coins | 130 Coins |
| Legendary | 44,000 Coins | 400 Coins |
| Mythic | 90,000 Coins | 900 Coins |

Each miner can be upgraded individually up to level 5. Upgrade costs are 1,000 × (current level + 1) Coins; each level adds 3 Coins/hour and retains the existing +5 TH/s power bonus. Base upgrades cost 1,000 / 3,000 / 8,000 / 20,000 Coins for levels 2–5. Base income multipliers remain 1.00× / 1.10× / 1.25× / 1.45× / 1.70×.

Telegram Stars prices are separate and unchanged. Existing player balances, equipment, upgrade levels, base levels, transactions, referrals and Snapshot history are preserved by economy releases.

## Base technology research

Three research branches are available for permanent Coins-only upgrades: Liquid Cooling (base level 1), Power Optimization (base level 2), and ASIC Firmware (base level 3). Each branch has three levels; every level adds +2% to the farm's hourly mining income. The maximum combined research bonus is +18%. Each branch costs 2,000 / 6,000 / 15,000 Coins for levels 1–3. Research does not use Telegram Stars and does not change miner inventory, TH/s power, or existing balances. Research upgrades settle the current mining cycle before the new bonus takes effect.


## Dungeon expeditions pilot

The Abandoned Mine pilot adds a 15-floor exploration expedition with three difficulties, one regenerating daily key (maximum two), server-validated route choices, random discoveries, a final guardian-mechanism trial, and four collectible materials. Coins are granted once on completion (80/45, 140/85, or 200/125 depending on difficulty and final-trial outcome). No Stars purchases, PvP, turn-based combat, or Boss Battle are introduced. See `docs/dungeon-expeditions-pilot.md`. Production migration 0008 must only be applied after a fresh encrypted backup and isolated restore verification.
