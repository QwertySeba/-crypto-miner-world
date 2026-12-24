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


## Proposed mining economy scale (approval required)

A proposed 2x scale doubles miner purchase prices and hourly income, miner upgrade costs and per-level income bonus, and base upgrade costs. It leaves Stars prices, player Coins balances, miner inventory, base levels, and referral/task rewards unchanged. The price-to-income payback ratios remain unchanged. The change is not active until the data migration \`0006_mining_economy_scale_2x.sql\` is applied and the release is approved.
