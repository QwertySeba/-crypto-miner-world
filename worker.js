const HTML="<!doctype html>\n<html lang=\"ru\"><head><meta charset=\"UTF-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no\"><meta name=\"theme-color\" content=\"#090e1b\"><title>Crypto Miner World</title><link rel=\"stylesheet\" href=\"/styles.css\"><script src=\"https://telegram.org/js/telegram-web-app.js\"></script></head>\n<body><div class=\"app\">\n<header class=\"topbar\"><div class=\"brand\"><div class=\"brand-icon\">◆</div><div><b>CRYPTO MINER</b><small>WORLD <i id=\"seasonHeader\">SEASON 01</i></small></div></div><div style=\"display:flex;align-items:center;gap:10px\"><button id=\"languageToggle\" type=\"button\" aria-label=\"Switch language\" style=\"border:1px solid #426080;border-radius:8px;background:#13243a;color:#8cecff;padding:7px 10px;font-weight:900\">EN</button><div class=\"level\"><small>УРОВЕНЬ</small><b id=\"playerLevel\">01</b></div></div></header>\n<section class=\"stats\"><div class=\"stat\"><span>🪙 COINS</span><b id=\"coins\">1 000</b></div><div class=\"stat\"><span>💎 GEMS</span><b id=\"gems\">0</b></div><div class=\"stat\"><span>⚡ МОЩНОСТЬ</span><b id=\"power\">0 TH/s</b></div></section>\n<main>\n<section id=\"farmView\" class=\"view active\">\n<div class=\"hero\"><div><span class=\"eyebrow\">ВАША БАЗА · УРОВЕНЬ 1</span><h1>Майнинг-<em>станция</em></h1><p>Построй свою цифровую империю</p></div><div class=\"hero-crystal\">✦</div></div>\n<div class=\"section-title\"><span>МОЯ МАЙНИНГ-КОМНАТА</span><span class=\"online\">● ONLINE</span></div>\n<div class=\"room\"><div class=\"room-glow\"></div><div class=\"rack\"><div class=\"rack-top\"><span>MINING RACK 01</span><span><span id=\"rackCount\">0/10</span></span></div><div class=\"slots\"><button class=\"slot\" id=\"slot0\" aria-label=\"Слот 1\">＋</button><button class=\"slot\" id=\"slot1\" aria-label=\"Слот 2\">＋</button><button class=\"slot\" id=\"slot2\" aria-label=\"Слот 3\">＋</button><button class=\"slot\" id=\"slot3\" aria-label=\"Слот 4\">＋</button><button class=\"slot\" id=\"slot4\" aria-label=\"Слот 5\">＋</button><button class=\"slot\" id=\"slot5\" aria-label=\"Слот 6\">＋</button><button class=\"slot\" id=\"slot6\" aria-label=\"Слот 7\">＋</button><button class=\"slot\" id=\"slot7\" aria-label=\"Слот 8\">＋</button><button class=\"slot\" id=\"slot8\" aria-label=\"Слот 9\">＋</button><button class=\"slot\" id=\"slot9\" aria-label=\"Слот 10\">＋</button></div><div class=\"rack-base\"><i></i><i></i><i></i></div></div><div class=\"floor\"></div><div class=\"room-label\">PIXEL RIG · MK-I</div></div>\n<section class=\"earnings\"><div><small>ПРОИЗВОДИТЕЛЬНОСТЬ</small><b id=\"earning\">0.00</b><small>COINS / ЧАС · ИГРОВАЯ ЭКОНОМИКА</small></div><div class=\"bolt\">⚡</div></section>\n<article class=\"mining-cycle-card\"><div class=\"mining-cycle-head\"><div><span class=\"eyebrow\">4-HOUR MINING CYCLE</span><h2>ЦИКЛ <em>МАЙНИНГА</em></h2><p id=\"miningStatus\">Цикл майнинга · 4 часа</p></div><div class=\"mining-clock-icon\">⏱</div></div><div class=\"mining-timer\" id=\"miningTimer\">04:00:00</div><div class=\"mining-reward-row\"><span>НАГРАДА ЗА ЦИКЛ</span><b id=\"miningReward\">0.00 COINS</b></div><button id=\"miningClaimBtn\" class=\"primary-btn mining-claim-btn\" hidden>ЗАБРАТЬ НАГРАДУ</button><div class=\"auto-claim-row\"><div><b>AUTO-CLAIM</b><small id=\"autoClaimState\">Разблокировать навсегда · 250 Telegram Stars</small></div><button id=\"autoClaimBtn\" class=\"auto-claim-btn\">250 ⭐</button></div><p class=\"mining-footnote\">Auto-claim также навсегда открывается при покупке Quantum Miner X или Nova Core L.</p></article>\n<div class=\"section-title store-title\"><span>МАГАЗИН ОБОРУДОВАНИЯ</span><span class=\"muted\">СТАРТОВАЯ СЕРИЯ</span></div>\n<div id=\"shopGrid\" class=\"shop-grid\"></div><div class=\"miner-card\"><div class=\"miner-info\"><b>МОЁ ОБОРУДОВАНИЕ</b><small>Установлено <strong id=\"owned\">0 / 10</strong></small><small>Каждый майнер улучшается отдельно до 5-го уровня. Управление доступно в инвентаре ниже.</small></div></div>\n</section>\n<section id=\"gamesView\" class=\"view\"><div class=\"page-head\"><span class=\"eyebrow\">АРКАДНЫЙ ЦЕНТР</span><h1>Мини-<em>игры</em></h1><p>Играй и получай Coins в игровой экономике.</p></div><article class=\"game-card\"><div class=\"game-head\"><div><span class=\"eyebrow\">АРКАДА · 10 СЕКУНД</span><h2>PIXEL TAP</h2><p>Нажимай как можно быстрее. Чем больше нажатий, тем выше награда.</p></div><div class=\"game-chip\">🪙 COINS</div></div><div class=\"game-score\"><div><small>ТВОЙ СЧЁТ</small><b id=\"tapScore\">0</b></div><div><small>ОСТАЛОСЬ</small><b id=\"tapTime\">10.0</b></div><div><small>НАГРАДА</small><b id=\"tapReward\">до 10</b></div></div><button id=\"tapStart\" class=\"primary-btn\">НАЧАТЬ ИГРУ</button><button id=\"tapButton\" class=\"tap-button\" disabled>⚡ TAP!</button><p id=\"gameStatus\" class=\"game-status\">3 попытки в день · за раунд до 100 Coins.</p></article></section>\n<section id=\"tasksView\" class=\"view\"><div class=\"page-head\"><span class=\"eyebrow\">ЦЕНТР ЗАДАНИЙ</span><h1>Играй и <em>получай награды</em></h1><p>Выполняй задания и получай Coins и XP.</p></div><div class=\"section-title\"><span>ЕЖЕДНЕВНЫЕ ЗАДАНИЯ</span><span class=\"muted\">ОБНОВЛЕНИЕ В 00:00 UTC</span></div><div id=\"taskList\" class=\"task-list\"><div class=\"shop-empty\">Загружаем задания…</div></div><div class=\"section-title\"><span>СОЦИАЛЬНЫЕ ЗАДАНИЯ</span><span class=\"muted\">ОДНОРАЗОВЫЕ НАГРАДЫ</span></div><div id=\"socialTaskList\" class=\"task-list\"><div class=\"shop-empty\">Загружаем социальные задания…</div></div><div class=\"section-title\"><span>ЗАДАНИЯ СПОНСОРОВ</span><span class=\"muted\">НОВЫЕ ВОЗМОЖНОСТИ</span></div><div id=\"sponsorTaskList\" class=\"task-list\"><div class=\"shop-empty\">Загружаем задания спонсоров…</div></div></section>\n<section id=\"inventoryView\" class=\"view\"><div class=\"page-head\"><span class=\"eyebrow\">ВАШИ АКТИВЫ</span><h1>Мой <em>склад</em></h1><p>Оборудование, которым вы владеете.</p></div><div id=\"inventoryGrid\" class=\"inventory-grid\"></div><article class=\"feature-card\"><div class=\"feature-icon\">⚡</div><div><b>ВСЯ МОЩНОСТЬ ФЕРМЫ</b><p>Майнеров: <strong id=\"inventoryOwned\">0</strong><br>Общая мощность: <strong id=\"inventoryPower\">0 TH/s</strong></p></div></article></section>\n<section id=\"profileView\" class=\"view\"><div class=\"page-head\"><span class=\"eyebrow\">ВАШ АККАУНТ</span><h1>Мой <em>профиль</em></h1><p>Игровая карточка и статистика аккаунта.</p></div><article class=\"profile-hero\"><div class=\"profile-avatar\" id=\"profileAvatar\">👤</div><div class=\"profile-identity\"><b id=\"profileName\">Игрок</b><span id=\"profileUsername\">@username</span><small id=\"profileId\">ID: —</small></div><span class=\"profile-status\">● ONLINE</span></article><div class=\"profile-stats\"><div><small>🪙 COINS</small><b id=\"profileCoins\">0</b></div><div><small>💎 GEMS</small><b id=\"profileGems\">0</b></div><div><small>⚡ МОЩНОСТЬ</small><b id=\"profilePower\">0 TH/s</b></div><div><small>🖥 МАЙНЕРОВ</small><b id=\"profileOwned\">0 / 3</b></div></div><article class=\"profile-progression\"><div class=\"profile-level-line\"><b id=\"profileLevelName\">Уровень 1 · Новичок</b><span id=\"profileXpText\">0 XP · 0 / 100</span></div><div class=\"profile-xp-track\"><i id=\"profileXpBar\" style=\"width:0%\"></i></div><small id=\"profileXpHint\">До следующего уровня: 100 XP</small></article><div class=\"section-title\"><span>ДОСТИЖЕНИЯ</span><span class=\"muted\" id=\"achievementCount\">0 / 7</span></div><div id=\"achievementGrid\" class=\"achievement-grid\"></div><article class=\"profile-details\"><div><span>Дата регистрации</span><b id=\"profileJoined\">—</b></div><div><span>Платформа</span><b>Telegram Mini App</b></div></article><article class=\"profile-note\"><b>ВАШ ПРОГРЕСС СОХРАНЯЕТСЯ</b><p>Опыт, уровни и достижения сохраняются на сервере и привязаны к вашему Telegram-аккаунту.</p></article></section>\n<section id=\"ratingView\" class=\"view\"><div class=\"page-head\"><span class=\"eyebrow\">СОРЕВНОВАНИЯ</span><h1>Таблица <em>лидеров</em></h1><p>Три рейтинга и еженедельный призовой фонд.</p></div><article class=\"rating-prize\"><span>НЕДЕЛЬНЫЙ ПРИЗОВОЙ ФОНД</span><b>50 000 <small>COINS</small></b><p>🥇 25 000 · 🥈 15 000 · 🥉 10 000</p></article><article class=\"referral-panel\"><div class=\"referral-heading\"><div><span class=\"eyebrow\">ПРИГЛАШАЙ ДРУЗЕЙ</span><h2>РЕФЕРАЛЬНАЯ СЕТЬ</h2><p id=\"referralMonth\">Месячный рейтинг активных рефералов</p></div><div class=\"referral-icon\">🤝</div></div><div class=\"referral-prize\"><span>ПРИЗОВОЙ ФОНД МЕСЯЦА</span><b>50 000 <small>COINS</small></b><p>🥇 25 000 · 🥈 15 000 · 🥉 10 000</p></div><div class=\"referral-stats\"><div><small>ВСЕГО ПРИГЛАШЕНО</small><b id=\"referralTotal\">0</b></div><div><small>АКТИВНЫЕ В ЭТОМ МЕСЯЦЕ</small><b id=\"referralActive\">0</b></div><div><small>ТВОЁ МЕСТО</small><b id=\"referralRank\">—</b></div></div><label class=\"referral-link-label\" for=\"referralLink\">ТВОЯ ПЕРСОНАЛЬНАЯ ССЫЛКА</label><div class=\"referral-link-row\"><input id=\"referralLink\" readonly value=\"Загружаем ссылку…\"><button id=\"referralShare\" type=\"button\">ПОДЕЛИТЬСЯ</button></div><div class=\"season-list-title\">ТОП-100 РЕФОВОДОВ · АКТИВНЫЕ ИГРОКИ</div><div id=\"referralRows\" class=\"leaderboard-rows\"><div class=\"shop-empty\">Загружаем рейтинг рефоводов…</div></div><p class=\"referral-rule\" id=\"referralRule\">Активный реферал — игрок, завершивший хотя бы один раунд Pixel Tap в текущем месяце UTC. Один аккаунт учитывается только у одного пригласившего.</p></article><article class=\"season-panel\"><div class=\"season-top\"><div><span class=\"eyebrow\">СЕЗОННОЕ СОБЫТИЕ</span><h2 id=\"seasonTitle\">СЕЗОН 01</h2><p id=\"seasonDates\">Загрузка сезона…</p></div><div class=\"season-mark\">🏆</div></div><div class=\"season-countdown\"><small>ДО ЗАВЕРШЕНИЯ</small><b id=\"seasonCountdown\">—</b></div><div class=\"season-mine\" id=\"seasonMine\">Ваша сезонная позиция загружается…</div><div class=\"season-list-title\">СЕЗОННЫЙ ТОП-100 · XP ЗА СЕЗОН</div><div id=\"seasonRows\" class=\"leaderboard-rows\"><div class=\"shop-empty\">Загружаем сезонный рейтинг…</div></div><p class=\"season-reward-note\">Три лидера получат эксклюзивные сезонные значки и звания. Coins, майнеры и общий опыт не сбрасываются.</p></article><div class=\"leader-tabs\"><button data-leaderboard-type=\"weekly\" class=\"active\">НЕДЕЛЯ</button><button data-leaderboard-type=\"xp\">ОПЫТ</button><button data-leaderboard-type=\"power\">МОЩНОСТЬ</button></div><p id=\"leaderboardPeriod\" class=\"leader-period\">Текущая неделя</p><article class=\"leader-me\" id=\"leaderboardMine\">Загружаем вашу позицию…</article><div id=\"leaderboardRows\" class=\"leaderboard-rows\"><div class=\"shop-empty\">Откройте рейтинг, чтобы загрузить таблицу.</div></div><p class=\"leader-note\">Недельные Coins получают три лучших игрока по XP, заработанному за завершённую неделю. Начисление выполняется при первом открытии рейтинга после смены недели.</p></section>\n<div class=\"notice\" id=\"notice\">Подключаем игровой профиль…</div>\n</main>\n<nav class=\"bottom-nav\"><button data-tab=\"farm\" class=\"active\"><span>⌂</span><small>ФЕРМА</small></button><button data-tab=\"games\"><span>🎮</span><small>ИГРЫ</small></button><button data-tab=\"tasks\"><span>☑</span><small>ЗАДАНИЯ</small></button><button data-tab=\"inventory\"><span>▣</span><small>СКЛАД</small></button><button data-tab=\"rating\"><span>♛</span><small>РЕЙТИНГ</small></button><button data-tab=\"profile\"><span>◉</span><small>ПРОФИЛЬ</small></button></nav>\n</div><script src=\"/app.js\"></script></body></html>";const CSS="*{box-sizing:border-box} :root{color-scheme:dark;font-family:Inter,-apple-system,BlinkMacSystemFont,\"Segoe UI\",Arial,sans-serif;background:#090e1b;color:#f4f6ff}body{margin:0;min-height:100vh;background:radial-gradient(ellipse at 50% -10%,#253b65 0,#111a2d 40%,#090e1b 78%)}button{font:inherit}.app{max-width:560px;margin:auto;padding:17px 16px 105px}.topbar,.brand,.stats,.section-title,.miner-card,.earnings{display:flex;align-items:center;justify-content:space-between}.topbar{margin:4px 0 20px}.brand{justify-content:flex-start;gap:11px;letter-spacing:1.5px;font-size:13px}.brand-icon{width:39px;height:39px;display:grid;place-items:center;background:linear-gradient(145deg,#65eaff,#438cff);color:#091425;border-radius:12px;font-size:25px;box-shadow:0 0 24px #48cfff44}.brand small{display:block;color:#9eafce;font-size:9px;margin-top:4px;letter-spacing:2px}.brand small i{font-style:normal;color:#66e8cb;margin-left:7px}.level{display:grid;text-align:center;background:#18253d;border:1px solid #405b83;border-radius:10px;padding:6px 12px}.level small{font-size:8px;color:#90a4c7}.level b{font-size:17px;color:#70e8ff}.stats{gap:8px}.stat{flex:1;min-width:0;background:linear-gradient(145deg,#1b2942,#131e32);border:1px solid #34496d;border-radius:12px;padding:12px 9px;box-shadow:inset 0 1px #ffffff08}.stat span,.stat b{display:block}.stat span{font-size:9px;color:#a8b8d5;white-space:nowrap}.stat b{font-size:15px;margin-top:8px;white-space:nowrap}.hero{display:flex;justify-content:space-between;align-items:center;margin:25px 0 5px;padding:18px 17px;border-radius:15px;background:linear-gradient(110deg,#172b49,#19223c 70%,#27335b);border:1px solid #354f77;overflow:hidden;position:relative}.eyebrow{font-size:9px;letter-spacing:2px;color:#68dff5;font-weight:800}.hero h1,.page-head h1{font-size:25px;margin:7px 0 4px;letter-spacing:-.7px}.hero h1 em,.page-head h1 em{font-style:normal;color:#71e6f4}.hero p,.page-head p{margin:0;color:#9caecc;font-size:11px}.hero-crystal{font-size:57px;color:#66dff4;text-shadow:0 0 25px #38d7ff;transform:rotate(12deg);padding-right:7px}.section-title{font-size:10px;font-weight:800;letter-spacing:1px;margin:22px 0 12px}.online{color:#69e8ad;font-size:9px}.room{height:238px;border:1px solid #405a80;border-radius:15px;position:relative;overflow:hidden;background:radial-gradient(ellipse at 50% 45%,#344b70,#1b2b48 62%,#111b2d);display:flex;align-items:center;justify-content:center;box-shadow:inset 0 0 50px #66d8ff0b}.room-glow{position:absolute;width:190px;height:130px;border-radius:50%;background:#48dfff1c;filter:blur(35px)}.rack{position:relative;z-index:1;width:84%;background:linear-gradient(180deg,#111b2b,#0d1523);border:4px solid #627796;border-bottom-width:8px;padding:11px 10px 0;box-shadow:0 12px 0 #090f19,0 0 26px #4bdcff25}.rack-top{display:flex;justify-content:space-between;color:#91a9cb;font-size:8px;letter-spacing:2px;margin-bottom:9px}.rack-top span:last-child{letter-spacing:1px;color:#72e8f1}.slots{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}.slot{height:78px;border:2px dashed #506787;background:linear-gradient(145deg,#1e304b,#17253b);display:grid;place-items:center;color:#7187a8;font-size:26px;border-radius:5px;cursor:pointer;transition:.15s}.slot:active{transform:scale(.97);border-color:#69e8f5}.slot.filled{border:1px solid #4b9db2;background:linear-gradient(145deg,#263f5a,#17283d)}.rack-base{height:12px;background:#627796;margin:11px -10px 0;display:flex;justify-content:space-around;align-items:center}.rack-base i{width:4px;height:4px;background:#152239}.floor{position:absolute;bottom:0;height:22px;width:100%;background:repeating-linear-gradient(90deg,#1c2a43 0 27px,#243652 27px 54px);border-top:2px solid #465e81}.room-label{position:absolute;bottom:27px;right:12px;font-size:7px;letter-spacing:2px;color:#8198ba}.earnings{margin-top:13px;padding:14px 16px;background:linear-gradient(110deg,#122f35,#15323a);border:1px solid #287766;border-radius:12px;box-shadow:0 5px 22px #00d9a00c}.earnings small{display:block;color:#8ab9b1;font-size:9px;margin:3px 0}.earnings b{font-size:24px;color:#75efb4}.bolt{font-size:30px;color:#ffca58;text-shadow:0 0 15px #ffbd3e66}.muted{color:#8799b8;font-size:8px}.miner-card{background:linear-gradient(145deg,#1b2942,#141f33);border:1px solid #3b5278;border-radius:14px;padding:13px;gap:11px;flex-wrap:wrap;box-shadow:0 8px 24px #0002}.miner-art{width:75px;height:75px;flex-shrink:0;background:#101b2c;border:1px solid #536b8e;border-radius:10px;display:grid;place-items:center;position:relative}.pixel-miner{width:47px;height:37px;background:#637d9e;border:4px solid #b2c8e4;position:relative;box-shadow:inset 0 0 0 3px #344963}.pixel-miner i{position:absolute;width:6px;height:6px;background:#66edff;top:7px;box-shadow:0 0 7px #54eaff}.pixel-miner i:nth-child(1){left:5px}.pixel-miner i:nth-child(2){left:16px}.pixel-miner i:nth-child(3){left:27px}.pixel-miner i:nth-child(4){width:31px;height:4px;top:23px;left:4px;background:#e8ba60;box-shadow:none}.art-glint{position:absolute;right:8px;top:6px;color:#75eaff;font-size:12px}.miner-info{flex:1;min-width:105px}.miner-info>*{display:block;margin:4px 0}.miner-info>b{font-size:12px;letter-spacing:.3px}.rarity{font-size:9px;color:#a8b9ff}.miner-info small{font-size:10px;color:#aab8cf}.miner-info strong{color:#e8f0ff}.miner-price{width:100%;border-top:1px solid #344765;padding-top:9px;display:flex;justify-content:space-between;align-items:center}.miner-price b{font-size:12px;color:#ffe08b}.miner-price small{font-size:8px;color:#8fa3c2;letter-spacing:1px}.primary-btn{width:100%;border:0;border-radius:9px;padding:14px;background:linear-gradient(100deg,#665cff,#398fff);color:white;font-size:11px;font-weight:900;letter-spacing:1px;box-shadow:0 5px 18px #496bff44;cursor:pointer}.primary-btn span{float:right;font-size:16px;line-height:11px}.primary-btn:disabled{opacity:.45;cursor:not-allowed;box-shadow:none}.notice{text-align:center;color:#9baac4;font-size:10px;line-height:1.5;margin:13px 8px 0;min-height:18px}.bottom-nav{position:fixed;z-index:5;bottom:0;left:50%;transform:translateX(-50%);width:min(560px,100%);display:flex;justify-content:space-around;background:#0e1829ee;backdrop-filter:blur(16px);border-top:1px solid #35496a;padding:9px 5px max(9px,env(safe-area-inset-bottom))}.bottom-nav button{flex:1;background:none;border:0;color:#8193b1;display:grid;gap:4px;justify-items:center;cursor:pointer;padding:3px}.bottom-nav button span{font-size:21px}.bottom-nav button.active{color:#70e6f5}.bottom-nav button.active span{text-shadow:0 0 13px #51dfff}.bottom-nav small{font-size:8px;letter-spacing:1px}.view{display:none}.view.active{display:block}.page-head{padding:26px 5px 20px}.page-head h1{font-size:28px}.feature-card{display:flex;align-items:center;gap:14px;padding:18px;background:linear-gradient(145deg,#1b2942,#141f33);border:1px solid #3b5278;border-radius:14px}.feature-icon{width:55px;height:55px;border-radius:12px;background:#223c59;color:#6ce4f6;display:grid;place-items:center;font-size:25px}.feature-card b{font-size:12px}.feature-card p{font-size:11px;line-height:1.6;color:#aab8cf;margin:6px 0}.coming{font-size:8px;letter-spacing:1px;color:#f4c86b;border:1px solid #735e38;border-radius:5px;padding:4px 6px}@media(min-width:500px){.app{padding-top:25px}.room{height:270px}.slot{height:92px}}\n/* Animated pixel mining rigs */\n.pixel-miner{animation:rig-pulse 2.8s ease-in-out infinite;transform:translateZ(0)}\n.pixel-miner:before{content:\"\";position:absolute;left:8px;top:3px;width:22px;height:22px;border:2px solid #9deeff;border-radius:50%;background:repeating-conic-gradient(from 0deg,#5de7ff 0 12deg,transparent 12deg 45deg);animation:fan-spin .75s linear infinite;box-shadow:0 0 8px #48dfff88}\n.pixel-miner:after{content:\"\";position:absolute;right:-7px;top:-7px;width:5px;height:5px;background:#70ffb4;box-shadow:0 0 8px #70ffb4;animation:status-blink 1.4s steps(2,end) infinite}\n@keyframes fan-spin{to{transform:rotate(360deg)}}\n@keyframes rig-pulse{0%,100%{filter:drop-shadow(0 0 2px #4bdcff22)}50%{filter:drop-shadow(0 0 9px #4bdcff99)}}\n@keyframes status-blink{50%{opacity:.2}}\n.room-glow{animation:room-breathe 4s ease-in-out infinite}\n@keyframes room-breathe{0%,100%{opacity:.55;transform:scale(.92)}50%{opacity:1;transform:scale(1.12)}}\n.upgrade-panel{width:100%;border-top:1px solid #344765;padding-top:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}\n.upgrade-copy{display:grid;gap:5px;min-width:0}.upgrade-copy>b{font-size:10px;letter-spacing:.5px;color:#b9d8ff}.upgrade-copy small{font-size:9px;color:#91a5c4}.upgrade-copy strong{color:#e5f2ff}\n.upgrade-btn{border:1px solid #8a70ff;border-radius:8px;padding:11px 13px;background:linear-gradient(110deg,#453a89,#315eaa);color:#fff;font-size:9px;font-weight:900;letter-spacing:.6px;cursor:pointer}\n.upgrade-btn:disabled{opacity:.38;cursor:not-allowed}.upgrade-btn span{margin-left:5px}\n@media(prefers-reduced-motion:reduce){.pixel-miner,.pixel-miner:before,.pixel-miner:after,.room-glow{animation:none!important}}\n\n.shop-grid,.inventory-grid{display:grid;gap:12px}.miner-card .miner-art{width:68px;height:68px}.miner-info{flex:1}.rarity{font-weight:900;letter-spacing:1px}.rarity.rare{color:#63d7ff}.rarity.epic{color:#c18cff}.rarity.legendary{color:#ffd36b}.miner-card .miner-price{margin-top:3px}.miner-card .primary-btn{margin-top:2px}.miner-description{width:100%;font-size:10px;color:#91a5c4;line-height:1.45}.inventory-item{display:flex;align-items:center;gap:12px;padding:13px;background:linear-gradient(145deg,#1b2942,#141f33);border:1px solid #3b5278;border-radius:12px}.inventory-item .miner-art{width:52px;height:52px;flex-shrink:0}.inventory-item b{font-size:11px}.inventory-item p{margin:5px 0 0;color:#9eafce;font-size:10px}.shop-empty{padding:14px;color:#9eafce;font-size:11px}\n\n.game-card{padding:16px;border:1px solid #41618b;border-radius:16px;background:radial-gradient(ellipse at 50% 0,#29476b,#17263e 70%);box-shadow:0 12px 30px #0003}.game-head{display:flex;justify-content:space-between;gap:12px;align-items:flex-start}.game-head h2{margin:7px 0;font-size:22px;letter-spacing:2px;color:#8cecff}.game-head p{font-size:11px;line-height:1.55;color:#aabbd6;margin:0}.game-chip{white-space:nowrap;border:1px solid #5a7397;border-radius:8px;padding:8px;font-size:9px;color:#ffdf8a}.game-score{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:17px 0}.game-score>div{background:#101b2c;border:1px solid #344d70;border-radius:10px;padding:10px;text-align:center}.game-score small,.game-score b{display:block}.game-score small{font-size:8px;color:#8fa6c7}.game-score b{font-size:21px;margin-top:5px;color:#f0f5ff}.tap-button{width:100%;height:100px;border:2px solid #75e8ff;border-radius:13px;background:linear-gradient(145deg,#285a80,#3446a0);color:#fff;font-size:27px;font-weight:1000;letter-spacing:3px;box-shadow:0 0 25px #49dfff35;touch-action:manipulation}.tap-button:disabled{opacity:.35}.tap-button:active{transform:scale(.985);background:#3278a4}.game-status{min-height:18px;text-align:center;color:#a3b4d0;font-size:10px;margin:12px 0 0}.task-list{display:grid;gap:10px}.task-card{display:flex;align-items:center;gap:12px;padding:13px;border:1px solid #354d70;border-radius:12px;background:linear-gradient(145deg,#1b2942,#141f33)}.task-icon{width:40px;height:40px;border-radius:10px;background:#233d5b;display:grid;place-items:center;font-size:18px}.task-copy{flex:1;min-width:0}.task-copy b{font-size:11px}.task-copy p{font-size:9px;color:#9eafce;line-height:1.4;margin:4px 0}.task-reward{font-size:10px;color:#ffdf8a;font-weight:900;white-space:nowrap}.task-claim{border:1px solid #5b81b8;border-radius:7px;background:#294c78;color:white;padding:9px 10px;font-size:9px;font-weight:900}.task-claim:disabled{opacity:.4}.task-done{font-size:9px;color:#72e8b3;font-weight:900}\n\n/* Player profile */\n.profile-hero{display:flex;align-items:center;gap:13px;padding:17px;background:linear-gradient(120deg,#1d3657,#20284a);border:1px solid #45638d;border-radius:16px;position:relative;overflow:hidden}.profile-avatar{width:68px;height:68px;flex-shrink:0;border-radius:50%;display:grid;place-items:center;background:linear-gradient(145deg,#66eaff,#7568ff);color:#10182b;font-size:28px;font-weight:900;border:3px solid #a2edff;box-shadow:0 0 22px #55dfff55;overflow:hidden}.profile-avatar img{width:100%;height:100%;object-fit:cover}.profile-identity{display:grid;gap:5px;min-width:0}.profile-identity b{font-size:17px;overflow-wrap:anywhere}.profile-identity span{font-size:11px;color:#75e4ff}.profile-identity small{font-size:9px;color:#92a7c8}.profile-status{margin-left:auto;align-self:flex-start;white-space:nowrap;font-size:8px;color:#71edb3}.profile-stats{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin:13px 0}.profile-stats>div{padding:14px;background:linear-gradient(145deg,#1b2942,#141f33);border:1px solid #3b5278;border-radius:12px}.profile-stats small,.profile-stats b{display:block}.profile-stats small{font-size:9px;color:#9eb2d1}.profile-stats b{font-size:18px;margin-top:8px}.profile-details{padding:5px 15px;background:#17243a;border:1px solid #354d70;border-radius:13px}.profile-details>div{display:flex;justify-content:space-between;gap:12px;padding:13px 0;border-bottom:1px solid #344765;font-size:10px}.profile-details>div:last-child{border:0}.profile-details span{color:#91a5c4}.profile-details b{text-align:right;color:#e8f1ff}.profile-note{margin-top:12px;padding:15px;border:1px solid #286a68;border-radius:12px;background:linear-gradient(110deg,#123439,#172b3b)}.profile-note b{font-size:10px;color:#7ce8c2}.profile-note p{font-size:10px;line-height:1.55;color:#a6c4c7;margin:7px 0 0}.bottom-nav button small{font-size:7px}@media(max-width:380px){.bottom-nav button span{font-size:18px}.bottom-nav button small{font-size:6px}.profile-status{display:none}}\n\n/* XP, levels and achievements */\n.profile-progression{margin:13px 0;padding:15px;background:linear-gradient(120deg,#1b3150,#1d2945);border:1px solid #45638d;border-radius:13px}\n.profile-level-line{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px}\n.profile-level-line b{font-size:12px;color:#8cecff}.profile-level-line span{font-size:9px;color:#a8bbd8;white-space:nowrap}\n.profile-xp-track{height:11px;border-radius:20px;background:#0d1728;border:1px solid #405a7d;overflow:hidden}\n.profile-xp-track i{display:block;height:100%;border-radius:20px;background:linear-gradient(90deg,#4c8cff,#67e8f5,#75efb4);box-shadow:0 0 12px #58dfff88;transition:width .35s ease}\n.profile-progression>small{display:block;margin-top:9px;font-size:9px;color:#9eb3d1}\n.achievement-grid{display:grid;gap:9px}\n.achievement-card{display:flex;align-items:center;gap:10px;padding:12px;border:1px solid #354d70;border-radius:11px;background:linear-gradient(145deg,#1b2942,#141f33)}\n.achievement-card.unlocked{border-color:#397e79;background:linear-gradient(110deg,#173b3d,#172c3c)}\n.achievement-icon{width:39px;height:39px;flex-shrink:0;display:grid;place-items:center;border-radius:10px;background:#243b58;font-size:18px}\n.achievement-card.unlocked .achievement-icon{background:#285b54}\n.achievement-copy{flex:1;min-width:0}.achievement-copy b{font-size:10px}.achievement-copy p{font-size:9px;line-height:1.35;color:#9eafce;margin:4px 0}.achievement-copy small{font-size:8px;color:#ffdf8a}\n.achievement-state{font-size:7px;letter-spacing:.5px;color:#879ab8;white-space:nowrap;font-weight:900}\n.achievement-card.unlocked .achievement-state{color:#75efb4}\n\n/* Hardcore economy and leaderboard */\n.rating-prize{background:linear-gradient(135deg,#18294a,#24204a);border:1px solid rgba(126,157,255,.28);border-radius:18px;padding:20px;margin:16px 0;text-align:center}.rating-prize span{display:block;color:#9eafd0;font-size:10px;letter-spacing:1.5px;font-weight:800}.rating-prize b{display:block;font-size:36px;color:#ffe08a;margin:7px 0}.rating-prize b small{font-size:12px}.rating-prize p{margin:0;color:#d8def0;font-size:12px}.leader-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin:18px 0 10px}.leader-tabs button{border:1px solid #293650;background:#111a2b;color:#9caecb;border-radius:10px;padding:11px 5px;font-size:10px;font-weight:800}.leader-tabs button.active{background:#263e68;border-color:#76a8ff;color:#fff}.leader-period{color:#8e9db7;font-size:11px;margin:8px 2px}.leader-me{padding:13px 15px;border-radius:12px;background:#172b30;border:1px solid #2e5b55;color:#b6f3df;font-size:12px;font-weight:700;margin-bottom:12px}.leaderboard-rows{display:grid;gap:7px}.leader-row{display:grid;grid-template-columns:38px minmax(0,1fr) auto;align-items:center;gap:10px;background:#111a2a;border:1px solid #202d44;border-radius:11px;padding:12px}.leader-place{color:#8da8d8;font-size:13px}.leader-name{font-size:13px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.leader-score{font-size:12px;color:#f5d47e;white-space:nowrap}.leader-note{font-size:10px;line-height:1.5;color:#8795ad;margin:14px 2px 4px}\n.season-panel{margin:16px 0 20px;padding:16px;border:1px solid #536a9d;border-radius:17px;background:linear-gradient(145deg,#1d3151,#252348 75%,#17243b);box-shadow:0 10px 28px #0003}.season-top{display:flex;justify-content:space-between;align-items:center;gap:12px}.season-top h2{font-size:20px;letter-spacing:1px;margin:6px 0;color:#ffe08a}.season-top p{font-size:9px;color:#aabbd6;margin:0}.season-mark{font-size:36px;filter:drop-shadow(0 0 12px #ffd36b66)}.season-countdown{display:flex;justify-content:space-between;align-items:center;margin:15px 0;padding:12px;border-radius:10px;background:#101b30;border:1px solid #3b5278}.season-countdown small{font-size:9px;color:#9eafce;letter-spacing:1px}.season-countdown b{font-size:17px;color:#79e7f4}.season-mine{padding:12px;border-radius:10px;background:#173b3d;border:1px solid #397e79;color:#b6f3df;font-size:11px;font-weight:800}.season-list-title{margin:16px 0 9px;font-size:9px;font-weight:900;letter-spacing:1px;color:#a9bbd7}.season-reward-note{font-size:9px;line-height:1.5;color:#98a8c4;margin:12px 2px 0}\n.referral-panel{margin:16px 0 20px;padding:16px;border:1px solid #477b73;border-radius:17px;background:linear-gradient(145deg,#183a3a,#1b2c43 72%,#202441);box-shadow:0 10px 28px #0003}.referral-heading{display:flex;align-items:center;justify-content:space-between;gap:12px}.referral-heading h2{font-size:17px;letter-spacing:1px;margin:6px 0;color:#b8f5db}.referral-heading p{font-size:9px;color:#aabbd6;margin:0}.referral-icon{font-size:34px}.referral-prize{margin:14px 0;padding:13px;border-radius:11px;background:#102b30;border:1px solid #386e6a}.referral-prize>span{display:block;font-size:9px;letter-spacing:1px;color:#a4c8c3}.referral-prize>b{display:block;font-size:24px;color:#8cf0d0;margin:5px 0}.referral-prize small{font-size:10px}.referral-prize p{font-size:10px;color:#c5d7d2;margin:0}.referral-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin:12px 0}.referral-stats>div{padding:10px 7px;border-radius:9px;background:#101b30;border:1px solid #344d65;min-width:0}.referral-stats small{display:block;font-size:8px;line-height:1.4;color:#9eafce;min-height:23px}.referral-stats b{display:block;font-size:19px;color:#e3f7ef;margin-top:4px}.referral-link-label{display:block;margin:13px 0 6px;font-size:9px;color:#a9bbd7;letter-spacing:1px}.referral-link-row{display:flex;gap:7px}.referral-link-row input{min-width:0;flex:1;padding:10px 8px;border:1px solid #456b69;border-radius:8px;background:#101b30;color:#d9f6ec;font-size:10px}.referral-link-row button{border:0;border-radius:8px;padding:0 12px;background:#51c6a0;color:#09221d;font-size:9px;font-weight:900}.referral-sub{display:block;font-size:8px;color:#8fa4bf;margin-top:3px}.referral-rule{font-size:9px;line-height:1.55;color:#9eafc4;margin:12px 2px 0}\n/* Six-item navigation */\n.bottom-nav button{min-width:0}.bottom-nav button small{font-size:7px;letter-spacing:.35px;white-space:nowrap}.bottom-nav button span{font-size:19px}@media(max-width:380px){.bottom-nav{padding-left:2px;padding-right:2px}.bottom-nav button small{font-size:6px;letter-spacing:0}.bottom-nav button span{font-size:17px}}\n\n.mining-cycle-card{margin:14px 0 20px;padding:17px;border:1px solid #397f8a;border-radius:17px;background:radial-gradient(ellipse at 90% 0,#294e69 0,#192e49 48%,#142238 100%);box-shadow:0 12px 30px #0004,inset 0 1px #ffffff12;position:relative;overflow:hidden}\n.mining-cycle-card:before{content:\"\";position:absolute;right:-50px;top:-75px;width:180px;height:180px;border-radius:50%;background:#56e6ff14;filter:blur(20px);pointer-events:none}\n.mining-cycle-head{display:flex;justify-content:space-between;align-items:center;gap:12px;position:relative}.mining-cycle-head h2{margin:6px 0;font-size:17px;letter-spacing:1px}.mining-cycle-head h2 em{font-style:normal;color:#7ceaff}.mining-cycle-head p{margin:0;color:#a8bed7;font-size:10px}.mining-clock-icon{font-size:30px;color:#7ceaff;filter:drop-shadow(0 0 10px #55ddff88)}\n.mining-timer{margin:17px 0 13px;text-align:center;font-size:36px;font-weight:1000;letter-spacing:3px;color:#a5f2ff;text-shadow:0 0 18px #3ad9ff55;font-variant-numeric:tabular-nums}\n.mining-reward-row{display:flex;justify-content:space-between;align-items:center;padding:11px 12px;border-radius:10px;background:#0d1b2b99;border:1px solid #42627b}.mining-reward-row span{font-size:9px;color:#a4bad2;letter-spacing:1px}.mining-reward-row b{font-size:13px;color:#8ff0c0}\n.mining-claim-btn{margin-top:12px;background:linear-gradient(100deg,#16a77d,#47d7b1);color:#08241d;box-shadow:0 5px 18px #22c99a44}.mining-claim-btn[hidden],.auto-claim-btn[hidden]{display:none}\n.auto-claim-row{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:13px;padding:12px;border:1px solid #655c9b;border-radius:11px;background:linear-gradient(110deg,#25294d,#20233c)}.auto-claim-row>div{display:grid;gap:4px;min-width:0}.auto-claim-row b{font-size:11px;letter-spacing:1px;color:#d4c7ff}.auto-claim-row small{font-size:9px;line-height:1.35;color:#aeb4d4}\n.auto-claim-btn{flex-shrink:0;border:1px solid #a48aff;border-radius:9px;padding:11px 13px;background:linear-gradient(110deg,#7657df,#9b6aff);color:#fff;font-size:11px;font-weight:1000;box-shadow:0 4px 16px #805cff44}\n.mining-footnote{font-size:9px;line-height:1.45;color:#8fa4c2;margin:10px 2px 0}@media(max-width:380px){.mining-timer{font-size:30px}.mining-cycle-card{padding:14px}}\n\n/* Consistent visual polish across the game */\n.hero,.room,.earnings,.miner-card,.game-card,.task-card,.profile-hero,.profile-progression,.profile-details,.profile-note,.rating-prize,.season-panel,.referral-panel,.feature-card,.leader-row{box-shadow:0 9px 24px #02071255,inset 0 1px #ffffff08}\n.miner-card,.task-card,.inventory-item,.feature-card,.leader-row,.achievement-card{transition:transform .18s ease,border-color .18s ease,box-shadow .18s ease}\n.miner-card:active,.task-card:active,.inventory-item:active{transform:translateY(-1px)}\nbutton{transition:filter .15s ease,transform .15s ease,box-shadow .15s ease}\nbutton:active:not(:disabled){filter:brightness(1.13);transform:translateY(1px)}\nbutton:focus-visible{outline:2px solid #79eaff;outline-offset:3px}\n.hero{background:linear-gradient(112deg,#183654,#20284b 66%,#30315f);border-color:#42658b}\n.stat{background:linear-gradient(145deg,#1d304d,#121f34);border-color:#3a5478}\n.section-title{color:#d8e6fa}\n.achievement-card.unlocked{box-shadow:0 0 18px #42d4a010}\n.bottom-nav{box-shadow:0 -10px 28px #02071266}\n@media(prefers-reduced-motion:reduce){button,.miner-card,.task-card,.inventory-item{transition:none!important}}\n\n.miner-yield{width:100%;display:grid;gap:6px;padding:10px 11px;border:1px solid #2d766b;border-radius:9px;background:linear-gradient(110deg,#123b3b,#162f40);font-size:10px;color:#a8c9c4}.miner-yield span{display:flex;justify-content:space-between;gap:8px}.miner-yield b{color:#8cf0c0;white-space:nowrap}.miner-buy-row{width:100%;display:grid;grid-template-columns:1fr 1fr;gap:8px}.miner-buy-row .primary-btn{margin:0;padding:12px 8px;font-size:9px}.stars-buy-btn{border:1px solid #a48aff;border-radius:9px;padding:11px 8px;background:linear-gradient(110deg,#7657df,#9b6aff);color:#fff;font-size:9px;font-weight:1000;letter-spacing:.3px}.stars-buy-btn:disabled{opacity:.4}\n\n/* Ten individual miner bays and per-unit upgrade controls */\n.slots{grid-template-columns:repeat(5,minmax(0,1fr));gap:5px}\n.slot{height:54px;font-size:20px;min-width:0}\n.room{height:250px}\n.inventory-item{align-items:flex-start}\n.inventory-item-copy{flex:1;min-width:0}\n.inventory-item p{line-height:1.45}\n.inventory-actions{display:flex;flex-wrap:wrap;gap:7px;margin-top:9px}\n.inventory-actions .upgrade-btn,.inventory-actions .task-claim{margin:0;padding:9px 10px;font-size:9px}\n.inventory-actions .upgrade-btn{flex:1;min-width:120px}\n.inventory-actions .task-claim{flex:0 0 auto}\n@media(min-width:500px){.room{height:280px}.slot{height:64px}}\n\n/* Compact 10-bay mining rack */\n.slots{grid-template-columns:repeat(5,38px);justify-content:center;gap:4px}\n.slot{width:38px;height:34px;min-width:0;padding:0;font-size:13px;border-radius:4px}\n.room{height:190px}\n.rack{width:86%;padding:6px 5px 0;border-width:2px}\n.rack-top{margin-bottom:4px;font-size:6px}\n.rack-base{margin:6px -5px 0;height:7px}\n@media(min-width:500px){.slots{grid-template-columns:repeat(5,42px)}.slot{width:42px;height:37px}.room{height:205px}}\n@media(max-width:360px){.slots{grid-template-columns:repeat(5,34px);gap:3px}.slot{width:34px;height:31px;font-size:12px}}\n";
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"}});
async function hmac(key,data){const k=await crypto.subtle.importKey("raw",key,{name:"HMAC",hash:"SHA-256"},false,["sign"]);return new Uint8Array(await crypto.subtle.sign("HMAC",k,new TextEncoder().encode(data)))}
const hex=b=>Array.from(b,x=>x.toString(16).padStart(2,"0")).join("");
async function verify(initData,token){if(!initData||!token)return null;const p=new URLSearchParams(initData),hash=p.get("hash");if(!hash)return null;p.delete("hash");const ts=Number(p.get("auth_date")),now=Date.now()/1000;if(!ts||now-ts>86400||ts>now+60)return null;const check=[...p.entries()].sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>k+"="+v).join("\n");const secret=await hmac(new TextEncoder().encode("WebAppData"),token),actual=hex(await hmac(secret,check));if(actual.length!==hash.length)return null;let diff=0;for(let i=0;i<actual.length;i++)diff|=actual.charCodeAt(i)^hash.charCodeAt(i);if(diff)return null;try{const u=JSON.parse(p.get("user")||"{}");u.start_param=p.get("start_param")||null;return u.id?u:null}catch{return null}}
async function settle(env,id){
 const sql="UPDATE players SET coins=coins+CAST((MIN(86400,MAX(0,unixepoch()-mining_updated_at))*COALESCE((SELECT SUM(m.power+mi.upgrade_level*5)*0.15/3600 FROM miner_instances mi JOIN miners m ON m.id=mi.miner_id WHERE mi.telegram_id=players.telegram_id),0)+mining_remainder) AS INTEGER), mining_remainder=(MIN(86400,MAX(0,unixepoch()-mining_updated_at))*COALESCE((SELECT SUM(m.power+mi.upgrade_level*5)*0.15/3600 FROM miner_instances mi JOIN miners m ON m.id=mi.miner_id WHERE mi.telegram_id=players.telegram_id),0)+mining_remainder)-CAST((MIN(86400,MAX(0,unixepoch()-mining_updated_at))*COALESCE((SELECT SUM(m.power+mi.upgrade_level*5)*0.15/3600 FROM miner_instances mi JOIN miners m ON m.id=mi.miner_id WHERE mi.telegram_id=players.telegram_id),0)+mining_remainder) AS INTEGER), mining_updated_at=unixepoch() WHERE telegram_id=? AND mining_updated_at>0";
 await env.DB.prepare(sql).bind(id).run();
}
async function miningRate(env,id){
 const r=await env.DB.prepare("SELECT COALESCE(SUM(m.power+mi.upgrade_level*5)*0.15/3600,0) rate FROM miner_instances mi JOIN miners m ON m.id=mi.miner_id WHERE mi.telegram_id=?").bind(id).first();
 return Number(r?.rate||0);
}
async function processMiningCycle(env,id){
 const p=await env.DB.prepare("SELECT mining_cycle_ends_at,mining_remainder,mining_claimable_coins,mining_claim_ready,auto_claim FROM players WHERE telegram_id=?").bind(id).first();
 const now=Math.floor(Date.now()/1000);
 if(!p||Number(p.mining_cycle_ends_at||0)>now)return;
 const rate=await miningRate(env,id);
 if(Number(p.auto_claim)===1){
  const total=Number(p.mining_claim_ready)===1?Number(p.mining_claimable_coins||0):14400*rate+Number(p.mining_remainder||0);
  const reward=Number(p.mining_claim_ready)===1?total:Math.floor(total);
  const remainder=Number(p.mining_claim_ready)===1?Number(p.mining_remainder||0):total-reward;
  const upd=await env.DB.prepare("UPDATE players SET coins=coins+?,mining_remainder=?,mining_cycle_started_at=?,mining_cycle_ends_at=?,mining_claimable_coins=0,mining_claim_ready=0 WHERE telegram_id=? AND auto_claim=1 AND mining_cycle_ends_at<=?").bind(reward,remainder,now,now+14400,id,now).run();
  if(upd.meta?.changes&&reward>0)await env.DB.prepare("INSERT INTO transactions(telegram_id,type,asset,amount,reference) VALUES(?,'mining_auto_claim','coins',?,'4h_cycle')").bind(id,reward).run();
  return;
 }
 if(Number(p.mining_claim_ready)!==1){
  const total=14400*rate+Number(p.mining_remainder||0),reward=Math.floor(total),remainder=total-reward;
  await env.DB.prepare("UPDATE players SET mining_claimable_coins=?,mining_remainder=?,mining_claim_ready=1 WHERE telegram_id=? AND mining_cycle_ends_at<=? AND mining_claim_ready=0").bind(reward,remainder,id,now).run();
 }
}
async function processAllMiningCycles(env){
 const now=Math.floor(Date.now()/1000);
 const rows=await env.DB.prepare("SELECT telegram_id FROM players WHERE mining_cycle_ends_at>0 AND mining_cycle_ends_at<=? AND (auto_claim=1 OR mining_claim_ready=0)").bind(now).all();
 for(const row of rows.results||[])await processMiningCycle(env,row.telegram_id);
}
async function telegramApi(env,method,payload){
 const r=await fetch("https://api.telegram.org/bot"+env.BOT_TOKEN+"/"+method,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
 const d=await r.json();if(!d.ok)throw Error(d.description||("Telegram "+method+" failed"));return d.result;
}
async function telegramWebhookSecret(env){
 return hex(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(env.BOT_TOKEN))));
}
async function handleTelegramUpdate(req,env){
 const secret=await telegramWebhookSecret(env);
 if(req.headers.get("X-Telegram-Bot-Api-Secret-Token")!==secret)return json({ok:false},403);
 const update=await req.json();
 if(update.pre_checkout_query){
  const q=update.pre_checkout_query,payload=String(q.invoice_payload||"");
  const payment=await env.DB.prepare("SELECT telegram_id,amount,currency,status FROM star_payments WHERE payload=?").bind(payload).first();
  const valid=payment&&payment.status==="pending"&&payment.currency==="XTR"&&String(payment.telegram_id)===String(q.from.id)&&Number(q.total_amount)===Number(payment.amount)&&q.currency==="XTR";
  await telegramApi(env,"answerPreCheckoutQuery",{pre_checkout_query_id:q.id,ok:!!valid,error_message:valid?undefined:"Платёж не прошёл проверку. Создайте новый счёт."});
  return json({ok:true});
 }
 const msg=update.message,sp=msg?.successful_payment;
 if(sp){
  const payload=String(sp.invoice_payload||""),id=String(msg.from?.id||""),charge=String(sp.telegram_payment_charge_id||"");
  if(sp.currency!=="XTR"||!id||!charge)return json({ok:true});
  const payment=await env.DB.prepare("SELECT id,telegram_id,amount,currency,status FROM star_payments WHERE payload=?").bind(payload).first();
  if(!payment||payment.status!=="pending"||String(payment.telegram_id)!==id||Number(payment.amount)!==Number(sp.total_amount))return json({ok:true});
  if(payload.startsWith("autoclaim:")){
   const marked=await env.DB.prepare("UPDATE star_payments SET status='paid',charge_id=?,paid_at=CURRENT_TIMESTAMP WHERE payload=? AND telegram_id=? AND status='pending'").bind(charge,payload,id).run();
   if(marked.meta?.changes)await env.DB.prepare("UPDATE players SET auto_claim=1 WHERE telegram_id=?").bind(id).run();
   return json({ok:true});
  }
  if(payload.startsWith("miner:")){
   const minerId=payload.split(":")[1],miner=await env.DB.prepare("SELECT id,max_per_player FROM miners WHERE id=?").bind(minerId).first();
   if(!miner)return json({ok:true});
   const lock=await env.DB.prepare("UPDATE star_payments SET status='processing' WHERE payload=? AND telegram_id=? AND status='pending'").bind(payload,id).run();
   if(!lock.meta?.changes)return json({ok:true});
   await env.DB.prepare("INSERT OR IGNORE INTO inventory(telegram_id,miner_id,quantity) VALUES(?,?,0)").bind(id,minerId).run();
   const add=await env.DB.prepare("UPDATE inventory SET quantity=quantity+1 WHERE telegram_id=? AND miner_id=? AND quantity<? AND (SELECT COALESCE(SUM(quantity),0) FROM inventory WHERE telegram_id=?)<10").bind(id,minerId,miner.max_per_player,id).run();
   if(!add.meta?.changes){
    try{await telegramApi(env,"refundStarPayment",{user_id:Number(id),telegram_payment_charge_id:charge});}catch(e){}
    await env.DB.prepare("UPDATE star_payments SET status='refunded',charge_id=?,paid_at=CURRENT_TIMESTAMP WHERE payload=?").bind(charge,payload).run();
    return json({ok:true});
   }
   await env.DB.prepare("INSERT INTO miner_instances(telegram_id,miner_id,upgrade_level) VALUES(?,?,0)").bind(id,minerId).run();
   if(minerId==="pixel-miner-epic"||minerId==="pixel-miner-legendary")await env.DB.prepare("UPDATE players SET auto_claim=1 WHERE telegram_id=?").bind(id).run();
   await env.DB.batch([
    env.DB.prepare("UPDATE star_payments SET status='paid',charge_id=?,paid_at=CURRENT_TIMESTAMP WHERE payload=? AND status='processing'").bind(charge,payload),
    env.DB.prepare("INSERT INTO transactions(telegram_id,type,asset,amount,reference) VALUES(?,'purchase','stars',?,?)").bind(id,-Number(payment.amount),minerId)
   ]);
  }
 }
 return json({ok:true});
}

function progression(xp){
 const value=Math.max(0,Number(xp)||0),level=Math.min(100,Math.floor(Math.sqrt(value/100))+1),base=100*(level-1)*(level-1),next=level>=100?base:100*level*level;
 const rank=level>=80?"Легенда":level>=50?"Мастер":level>=30?"Эксперт":level>=15?"Инженер":level>=5?"Майнер":"Новичок";
 return{level,xp:value,currentLevelXp:Math.max(0,value-base),nextLevelXp:Math.max(0,next-base),remaining:Math.max(0,next-value),progress:level>=100?100:Math.max(0,Math.min(100,(value-base)/(next-base)*100)),rank};
}
async function awardDailyXp(env,id){
 const day=new Date().toISOString().slice(0,10),r=await env.DB.prepare("INSERT OR IGNORE INTO daily_xp_awards(telegram_id,award_date,amount) VALUES(?,?,5)").bind(id,day).run();
 if(r.meta?.changes)await env.DB.prepare("UPDATE players SET xp=xp+5 WHERE telegram_id=?").bind(id).run();
}
async function syncAchievements(env,id){
 const inv=await env.DB.prepare("SELECT COALESCE((SELECT SUM(quantity) FROM inventory WHERE telegram_id=?),0) quantity,COALESCE((SELECT SUM(m.power+mi.upgrade_level*5) FROM miner_instances mi JOIN miners m ON m.id=mi.miner_id WHERE mi.telegram_id=?),0) power,COALESCE((SELECT SUM(upgrade_level) FROM miner_instances WHERE telegram_id=?),0) upgrades").bind(id,id,id).first();
 const games=await env.DB.prepare("SELECT COUNT(*) count FROM game_sessions WHERE telegram_id=? AND completed_at IS NOT NULL").bind(id).first();
 const defs=[
  {id:"first_miner",title:"Первая установка",description:"Установи свой первый майнер.",xp:30,coins:200,ok:(inv.quantity||0)>=1},
  {id:"first_upgrade",title:"Технический прогресс",description:"Улучши любой майнер хотя бы один раз.",xp:40,coins:300,ok:(inv.upgrades||0)>=1},
  {id:"power_50",title:"Энергетический импульс",description:"Достигни мощности фермы 50 TH/s.",xp:50,coins:400,ok:(inv.power||0)>=50},
  {id:"power_100",title:"Промышленный масштаб",description:"Достигни мощности фермы 100 TH/s.",xp:100,coins:750,ok:(inv.power||0)>=100},
  {id:"first_game",title:"Первый запуск",description:"Заверши первую мини-игру.",xp:25,coins:200,ok:(games.count||0)>=1},
  {id:"games_10",title:"Аркадный ветеран",description:"Заверши 10 раундов Pixel Tap.",xp:75,coins:500,ok:(games.count||0)>=10},
  {id:"games_100",title:"Мастер реакции",description:"Заверши 100 раундов Pixel Tap.",xp:200,coins:1250,ok:(games.count||0)>=100}
 ];
 for(const a of defs){if(!a.ok)continue;const r=await env.DB.prepare("INSERT OR IGNORE INTO player_achievements(telegram_id,achievement_id,reward_xp,reward_coins) VALUES(?,?,?,?)").bind(id,a.id,a.xp,a.coins).run();if(r.meta?.changes){await env.DB.prepare("UPDATE players SET xp=xp+?,coins=coins+? WHERE telegram_id=?").bind(a.xp,a.coins,id).run();await env.DB.prepare("INSERT INTO transactions(telegram_id,type,asset,amount,reference) VALUES(?,'achievement_reward','coins',?,?)").bind(id,a.coins,a.id).run();}}
 return defs;
}
async function player(env,u){
 const id=String(u.id);
 await env.DB.prepare("INSERT OR IGNORE INTO players(telegram_id,username,display_name,coins) VALUES(?,?,?,500)").bind(id,u.username||null,(u.first_name||"Player").slice(0,80)).run();
 await ensureReferralProfile(env,id,u.start_param);
 await env.DB.prepare("INSERT OR IGNORE INTO inventory(telegram_id,miner_id,quantity) VALUES(?,'pixel-miner-1',0)").bind(id).run();
 await env.DB.prepare("WITH RECURSIVE seq(n) AS (SELECT 1 UNION ALL SELECT n+1 FROM seq WHERE n<10) INSERT INTO miner_instances(telegram_id,miner_id,upgrade_level) SELECT i.telegram_id,i.miner_id,i.upgrade_level FROM inventory i JOIN seq ON seq.n>(SELECT COUNT(*) FROM miner_instances x WHERE x.telegram_id=i.telegram_id AND x.miner_id=i.miner_id) AND seq.n<=i.quantity WHERE i.telegram_id=?").bind(id).run();
 await env.DB.prepare("UPDATE players SET mining_updated_at=unixepoch(),mining_cycle_started_at=CASE WHEN mining_cycle_started_at=0 THEN unixepoch() ELSE mining_cycle_started_at END,mining_cycle_ends_at=CASE WHEN mining_cycle_ends_at=0 THEN unixepoch()+14400 ELSE mining_cycle_ends_at END WHERE telegram_id=?").bind(id).run();
 await processMiningCycle(env,id);
 await env.DB.prepare("UPDATE players SET username=?,display_name=? WHERE telegram_id=?").bind(u.username||null,(u.first_name||"Player").slice(0,80),id).run();
 await awardDailyXp(env,id);const achievementDefs=await syncAchievements(env,id);
 const p=await env.DB.prepare("SELECT coins,gems,xp,mining_updated_at,mining_remainder,created_at,language,language_saved,auto_claim,mining_cycle_started_at,mining_cycle_ends_at,mining_claimable_coins,mining_claim_ready FROM players WHERE telegram_id=?").bind(id).first();
 const inv=await env.DB.prepare("SELECT COALESCE((SELECT SUM(quantity) FROM inventory WHERE telegram_id=?),0) quantity,COALESCE((SELECT SUM(m.power+mi.upgrade_level*5) FROM miner_instances mi JOIN miners m ON m.id=mi.miner_id WHERE mi.telegram_id=?),0) power,COALESCE((SELECT MAX(upgrade_level) FROM miner_instances WHERE telegram_id=?),0) upgrade_level").bind(id,id,id).first();
 const catalog=await env.DB.prepare("SELECT m.id,m.name,m.rarity,m.power,m.price,m.max_per_player,COALESCE(i.quantity,0) quantity,COALESCE(i.upgrade_level,0) upgrade_level FROM miners m LEFT JOIN inventory i ON i.miner_id=m.id AND i.telegram_id=? ORDER BY CASE m.rarity WHEN 'common' THEN 1 WHEN 'rare' THEN 2 WHEN 'epic' THEN 3 ELSE 4 END").bind(id).all();
 const instanceRows=await env.DB.prepare("SELECT instance_id,miner_id,upgrade_level FROM miner_instances WHERE telegram_id=? ORDER BY instance_id").bind(id).all();
 const instanceMap=new Map();for(const x of instanceRows.results||[]){if(!instanceMap.has(x.miner_id))instanceMap.set(x.miner_id,[]);instanceMap.get(x.miner_id).push(x)}
 const descriptions={"pixel-miner-1":"СТАРТОВАЯ СЕРИЯ","pixel-miner-rare":"НЕОНОВАЯ СЕРИЯ","pixel-miner-epic":"КВАНТОВАЯ СЕРИЯ","pixel-miner-legendary":"СЕРИЯ NOVA"};
 const details={"pixel-miner-1":"Надёжный стартовый майнер для первых шагов.","pixel-miner-rare":"Усиленный модуль с эффективным охлаждением.","pixel-miner-epic":"Высокопроизводительная квантовая установка.","pixel-miner-legendary":"Топовый реактор для мощной майнинг-фермы."};
 const starPrices={"pixel-miner-1":50,"pixel-miner-rare":150,"pixel-miner-epic":350,"pixel-miner-legendary":700};
 const miners=(catalog.results||[]).map(m=>({...m,instances:instanceMap.get(m.id)||[],starsPrice:starPrices[m.id]||0,description:descriptions[m.id]||"МАЙНЕР",details:details[m.id]||"Оборудование майнинг-фермы."}));
 const level=inv.upgrade_level||0,achRows=await env.DB.prepare("SELECT achievement_id,unlocked_at FROM player_achievements WHERE telegram_id=?").bind(id).all(),unlocked=new Map((achRows.results||[]).map(x=>[x.achievement_id,x.unlocked_at]));
 const achievements=achievementDefs.map(a=>({id:a.id,title:a.title,description:a.description,rewardXp:a.xp,rewardCoins:a.coins,unlocked:unlocked.has(a.id),unlockedAt:unlocked.get(a.id)||null}));
 return{progression:progression(p.xp||0),achievements,profile:{telegramId:id,username:u.username||null,displayName:[u.first_name,u.last_name].filter(Boolean).join(" ")||"Игрок",photoUrl:u.photo_url||null,createdAt:p.created_at||null},coins:p.coins,gems:p.gems,owned:inv.quantity||0,power:inv.power||0,ratePerHour:(inv.power||0)*0.15,fractionalCoins:p.mining_remainder||0,miningUpdatedAt:p.mining_updated_at||Math.floor(Date.now()/1000),language:p.language||"ru",languageSaved:!!p.language_saved,autoClaim:!!p.auto_claim,autoClaimPrice:250,miningCycleStartedAt:p.mining_cycle_started_at||0,miningCycleEndsAt:p.mining_cycle_ends_at||0,miningClaimableCoins:p.mining_claimable_coins||0,miningClaimReady:!!p.mining_claim_ready,upgradeLevel:level,nextUpgradeCost:level>=5?0:2500*(level+1),miners};
}
async function settleWeeklyRewards(env){
 const previous=await env.DB.prepare("SELECT strftime('%Y-W%W','now','-7 days') week_key").first();
 const winners=await env.DB.prepare("SELECT e.telegram_id,COALESCE(NULLIF(p.display_name,''),CASE WHEN p.username IS NOT NULL THEN '@'||p.username ELSE 'Игрок' END) name,SUM(e.amount) score FROM xp_events e JOIN players p ON p.telegram_id=e.telegram_id WHERE e.week_key=? GROUP BY e.telegram_id ORDER BY score DESC,e.telegram_id ASC LIMIT 3").bind(previous.week_key).all();
 const prizes=[25000,15000,10000];
 for(let i=0;i<(winners.results||[]).length;i++){
  const winner=winners.results[i],reward=prizes[i],paid=await env.DB.prepare("INSERT OR IGNORE INTO weekly_rewards(week_key,telegram_id,rank,reward_coins) VALUES(?,?,?,?)").bind(previous.week_key,winner.telegram_id,i+1,reward).run();
  if(paid.meta?.changes){await env.DB.prepare("UPDATE players SET coins=coins+? WHERE telegram_id=?").bind(reward,winner.telegram_id).run();await env.DB.prepare("INSERT INTO transactions(telegram_id,type,asset,amount,reference) VALUES(?,'weekly_reward','coins',?,?)").bind(winner.telegram_id,reward,previous.week_key+':rank-'+(i+1)).run();}
 }
}
async function ensureReferralProfile(env,id,startParam){
 let profile=await env.DB.prepare("SELECT telegram_id,referral_code,referred_by FROM referral_profiles WHERE telegram_id=?").bind(id).first();let created=false;
 if(!profile){for(let attempt=0;attempt<3&&!profile;attempt++){const code=crypto.randomUUID().replace(/-/g,"").slice(0,10).toUpperCase();const ins=await env.DB.prepare("INSERT OR IGNORE INTO referral_profiles(telegram_id,referral_code,referred_by,created_at) VALUES(?,?,NULL,?)").bind(id,code,Math.floor(Date.now()/1000)).run();if(ins.meta?.changes)created=true;profile=await env.DB.prepare("SELECT telegram_id,referral_code,referred_by FROM referral_profiles WHERE telegram_id=?").bind(id).first();}}
 if(created&&startParam&&String(startParam).startsWith("r_")){const code=String(startParam).slice(2).toUpperCase(),ref=await env.DB.prepare("SELECT telegram_id FROM referral_profiles WHERE referral_code=?").bind(code).first();if(ref&&String(ref.telegram_id)!==id){await env.DB.prepare("UPDATE referral_profiles SET referred_by=? WHERE telegram_id=? AND referred_by IS NULL").bind(ref.telegram_id,id).run();profile=await env.DB.prepare("SELECT telegram_id,referral_code,referred_by FROM referral_profiles WHERE telegram_id=?").bind(id).first();}}
 return profile;
}
async function settleMonthlyReferralRewards(env){
 const period=await env.DB.prepare("SELECT strftime('%Y-%m',date('now','start of month','-1 day')) month_key,unixepoch(date('now','start of month','-1 month')) start_ts,unixepoch(date('now','start of month')) end_ts").first();if(!period?.month_key||!period.start_ts||!period.end_ts)return;
 const winners=await env.DB.prepare("SELECT rp.referred_by telegram_id,COUNT(DISTINCT rp.telegram_id) active_referrals FROM referral_profiles rp WHERE rp.referred_by IS NOT NULL AND EXISTS(SELECT 1 FROM game_sessions gs WHERE gs.telegram_id=rp.telegram_id AND gs.completed_at>=? AND gs.completed_at<?) GROUP BY rp.referred_by ORDER BY active_referrals DESC,rp.referred_by ASC LIMIT 3").bind(period.start_ts,period.end_ts).all(),rewards=[25000,15000,10000],now=Math.floor(Date.now()/1000);
 for(let i=0;i<(winners.results||[]).length;i++){const winner=winners.results[i],reward=rewards[i],ins=await env.DB.prepare("INSERT OR IGNORE INTO monthly_referral_rewards(month_key,telegram_id,rank,active_referrals,reward_coins,paid_at) VALUES(?,?,?,?,?,?)").bind(period.month_key,winner.telegram_id,i+1,winner.active_referrals,reward,now).run();if(ins.meta?.changes){await env.DB.batch([env.DB.prepare("UPDATE players SET coins=coins+? WHERE telegram_id=?").bind(reward,winner.telegram_id),env.DB.prepare("INSERT INTO transactions(telegram_id,type,asset,amount,reference) VALUES(?,'referral_monthly_reward','coins',?,?)").bind(winner.telegram_id,reward,period.month_key+":rank-"+(i+1))]);}}
}
async function settleSeason(env){
 const now=Math.floor(Date.now()/1000);
 let active=await env.DB.prepare("SELECT * FROM seasons WHERE status='active' ORDER BY starts_at DESC LIMIT 1").first();
 if(active&&active.ends_at>now)return active;
 if(active&&active.ends_at<=now){
  const winners=await env.DB.prepare("SELECT e.telegram_id,SUM(e.amount) score FROM season_xp_events e WHERE e.season_id=? GROUP BY e.telegram_id ORDER BY score DESC,e.telegram_id ASC LIMIT 3").bind(active.season_id).all();
  const closed=await env.DB.prepare("UPDATE seasons SET status='completed' WHERE season_id=? AND status='active' AND ends_at<=?").bind(active.season_id,now).run();
  if(closed.meta?.changes){
   const rewards=(winners.results||[]).map((x,i)=>env.DB.prepare("INSERT OR IGNORE INTO season_rewards(season_id,telegram_id,rank,reward_code,granted_at) VALUES(?,?,?,?,?)").bind(active.season_id,x.telegram_id,i+1,"season_badge_"+String(active.season_id).replace(/[^a-z0-9]/gi,"_"),now));
   if(rewards.length)await env.DB.batch(rewards);
   const match=String(active.season_id).match(/(\\d+)$/),n=(match?Number(match[1]):1)+1,next="season-"+String(n).padStart(2,"0");
   await env.DB.prepare("INSERT OR IGNORE INTO seasons(season_id,title,starts_at,ends_at,status,created_at) VALUES(?,?,?,?, 'active',?)").bind(next,"Сезон "+String(n).padStart(2,"0"),active.ends_at,active.ends_at+2592000,now).run();
  }
 }
 active=await env.DB.prepare("SELECT * FROM seasons WHERE status='active' ORDER BY starts_at DESC LIMIT 1").first();
 if(!active){const last=await env.DB.prepare("SELECT * FROM seasons ORDER BY starts_at DESC LIMIT 1").first(),match=String(last?.season_id||"season-00").match(/(\\d+)$/),n=(match?Number(match[1]):0)+1,next="season-"+String(n).padStart(2,"0"),start=last?.ends_at||now;await env.DB.prepare("INSERT OR IGNORE INTO seasons(season_id,title,starts_at,ends_at,status,created_at) VALUES(?,?,?,?, 'active',?)").bind(next,"Сезон "+String(n).padStart(2,"0"),start,start+2592000,now).run();active=await env.DB.prepare("SELECT * FROM seasons WHERE status='active' ORDER BY starts_at DESC LIMIT 1").first()}
 return active;
}

export default{async fetch(req,env){
 const url=new URL(req.url);
 if(url.pathname==="/telegram/webhook"&&req.method==="POST")return handleTelegramUpdate(req,env);
 if(url.pathname.startsWith("/api/")){
  if(!env.DB||!env.BOT_TOKEN)return json({error:"Сервер не настроен"},503);
  const u=await verify(req.headers.get("X-Telegram-Init-Data"),env.BOT_TOKEN);
  if(!u)return json({error:"Telegram авторизация не прошла. Откройте игру через Telegram."},401);
  try{
   if(url.pathname==="/api/leaderboard"&&req.method==="GET"){
    const id=String(u.id),type=["weekly","xp","power"].includes(url.searchParams.get("type"))?url.searchParams.get("type"):"weekly";
    await settleWeeklyRewards(env);
    const current=await env.DB.prepare("SELECT strftime('%Y-W%W','now') week_key").first();
    let sql="";
    if(type==="power")sql="WITH scores AS (SELECT p.telegram_id,COALESCE(NULLIF(p.display_name,''),CASE WHEN p.username IS NOT NULL THEN '@'||p.username ELSE 'Игрок' END) name,COALESCE(SUM(i.quantity*(m.power+i.upgrade_level*5)),0) score FROM players p LEFT JOIN inventory i ON i.telegram_id=p.telegram_id LEFT JOIN miners m ON m.id=i.miner_id GROUP BY p.telegram_id), ranked AS (SELECT *,ROW_NUMBER() OVER(ORDER BY score DESC,telegram_id ASC) rank FROM scores) SELECT telegram_id,name,score,rank FROM ranked WHERE rank<=100 OR telegram_id=? ORDER BY rank LIMIT 101";
    else if(type==="xp")sql="WITH scores AS (SELECT p.telegram_id,COALESCE(NULLIF(p.display_name,''),CASE WHEN p.username IS NOT NULL THEN '@'||p.username ELSE 'Игрок' END) name,p.xp score FROM players p), ranked AS (SELECT *,ROW_NUMBER() OVER(ORDER BY score DESC,telegram_id ASC) rank FROM scores) SELECT telegram_id,name,score,rank FROM ranked WHERE rank<=100 OR telegram_id=? ORDER BY rank LIMIT 101";
    else sql="WITH scores AS (SELECT p.telegram_id,COALESCE(NULLIF(p.display_name,''),CASE WHEN p.username IS NOT NULL THEN '@'||p.username ELSE 'Игрок' END) name,COALESCE(SUM(e.amount),0) score FROM players p LEFT JOIN xp_events e ON e.telegram_id=p.telegram_id AND e.week_key=? GROUP BY p.telegram_id), ranked AS (SELECT *,ROW_NUMBER() OVER(ORDER BY score DESC,telegram_id ASC) rank FROM scores) SELECT telegram_id,name,score,rank FROM ranked WHERE rank<=100 OR telegram_id=? ORDER BY rank LIMIT 101";
    const rows=type==="weekly"?await env.DB.prepare(sql).bind(current.week_key,id).all():await env.DB.prepare(sql).bind(id).all();
    const mine=(rows.results||[]).find(x=>x.telegram_id===id)||null;
    const players=(rows.results||[]).filter(x=>x.rank<=100).map(x=>({rank:x.rank,name:x.name,score:x.score}));
    return json({type,weekKey:current.week_key,players,myRank:mine?.rank||null,myScore:mine?.score||0,prizes:[25000,15000,10000]});
   }
      if(url.pathname==="/api/referrals"&&req.method==="GET"){
    const id=String(u.id),profile=await ensureReferralProfile(env,id,u.start_param);await settleMonthlyReferralRewards(env);
    const period=await env.DB.prepare("SELECT strftime('%Y-%m','now') month_key,unixepoch(date('now','start of month')) start_ts,unixepoch(date('now','start of month','+1 month')) end_ts").first();
    const sql="WITH totals AS (SELECT referred_by owner,COUNT(*) total FROM referral_profiles WHERE referred_by IS NOT NULL GROUP BY referred_by), active AS (SELECT rp.referred_by owner,COUNT(DISTINCT rp.telegram_id) active FROM referral_profiles rp WHERE rp.referred_by IS NOT NULL AND EXISTS(SELECT 1 FROM game_sessions gs WHERE gs.telegram_id=rp.telegram_id AND gs.completed_at>=? AND gs.completed_at<?) GROUP BY rp.referred_by), scores AS (SELECT p.telegram_id,COALESCE(NULLIF(p.display_name,''),CASE WHEN p.username IS NOT NULL THEN '@'||p.username ELSE 'Игрок' END) name,COALESCE(a.active,0) active,COALESCE(t.total,0) total FROM players p LEFT JOIN active a ON a.owner=p.telegram_id LEFT JOIN totals t ON t.owner=p.telegram_id), ranked AS (SELECT *,ROW_NUMBER() OVER(ORDER BY active DESC,telegram_id ASC) rank FROM scores WHERE active>0 OR telegram_id=?) SELECT telegram_id,name,active,total,rank FROM ranked WHERE rank<=100 OR telegram_id=? ORDER BY rank LIMIT 101";
    const rows=await env.DB.prepare(sql).bind(period.start_ts,period.end_ts,id,id).all(),mine=(rows.results||[]).find(x=>x.telegram_id===id)||null;
    return json({monthKey:period.month_key,referralCode:profile.referral_code,inviteLink:"https://t.me/CryptoMinerWorld_bot?startapp=r_"+profile.referral_code,totalReferrals:mine?.total||0,activeReferrals:mine?.active||0,myRank:mine?.rank||null,players:(rows.results||[]).filter(x=>x.rank<=100).map(x=>({rank:x.rank,name:x.name,active:x.active,total:x.total})),prizes:[25000,15000,10000],activityRule:"Активный реферал — приглашённый игрок, завершивший хотя бы один раунд Pixel Tap в текущем месяце UTC."});
   }
   if(url.pathname==="/api/season"&&req.method==="GET"){
    const id=String(u.id),season=await settleSeason(env);if(!season)return json({error:"Сезон пока не создан"},503);
    const sql="WITH scores AS (SELECT p.telegram_id,COALESCE(NULLIF(p.display_name,''),CASE WHEN p.username IS NOT NULL THEN '@'||p.username ELSE 'Игрок' END) name,COALESCE(SUM(e.amount),0) score FROM players p LEFT JOIN season_xp_events e ON e.telegram_id=p.telegram_id AND e.season_id=? GROUP BY p.telegram_id), ranked AS (SELECT *,ROW_NUMBER() OVER(ORDER BY score DESC,telegram_id ASC) rank FROM scores) SELECT telegram_id,name,score,rank FROM ranked WHERE rank<=100 OR telegram_id=? ORDER BY rank LIMIT 101";
    const rows=await env.DB.prepare(sql).bind(season.season_id,id).all(),mine=(rows.results||[]).find(x=>x.telegram_id===id)||null;
    const rewards=await env.DB.prepare("SELECT rank,reward_code FROM season_rewards WHERE season_id=? AND telegram_id=?").bind(season.season_id,id).all();
    return json({season:{id:season.season_id,title:season.title,startsAt:season.starts_at,endsAt:season.ends_at,status:season.status},players:(rows.results||[]).filter(x=>x.rank<=100).map(x=>({rank:x.rank,name:x.name,score:x.score})),myRank:mine?.rank||null,myScore:mine?.score||0,rewards:rewards.results||[]});
   }
   if(url.pathname==="/api/me"&&req.method==="GET")return json(await player(env,u));
   if(url.pathname==="/api/settings/language"&&req.method==="POST"){
    let body;try{body=await req.json()}catch{return json({error:"Некорректный запрос"},400)}
    const language=body.language==="en"?"en":"ru";await player(env,u);
    await env.DB.prepare("UPDATE players SET language=?,language_saved=1 WHERE telegram_id=?").bind(language,String(u.id)).run();
    return json({success:true,language});
   }
   if(url.pathname==="/api/mining/claim"&&req.method==="POST"){
    const id=String(u.id);await player(env,u);await processMiningCycle(env,id);
    const p=await env.DB.prepare("SELECT mining_claim_ready,mining_claimable_coins FROM players WHERE telegram_id=?").bind(id).first();
    if(!p||Number(p.mining_claim_ready)!==1)return json({error:"Четырёхчасовой цикл ещё не завершён."},409);
    const reward=Number(p.mining_claimable_coins||0),now=Math.floor(Date.now()/1000);
    const upd=await env.DB.prepare("UPDATE players SET coins=coins+?,mining_claimable_coins=0,mining_claim_ready=0,mining_cycle_started_at=?,mining_cycle_ends_at=? WHERE telegram_id=? AND mining_claim_ready=1").bind(reward,now,now+14400,id).run();
    if(!upd.meta?.changes)return json({error:"Награда уже была забрана."},409);
    if(reward>0)await env.DB.prepare("INSERT INTO transactions(telegram_id,type,asset,amount,reference) VALUES(?,'mining_claim','coins',?,'4h_cycle')").bind(id,reward).run();
    return json(await player(env,u));
   }
   if(url.pathname==="/api/auto-claim/invoice"&&req.method==="POST"){
    const id=String(u.id);await player(env,u);
    const p=await env.DB.prepare("SELECT auto_claim FROM players WHERE telegram_id=?").bind(id).first();
    if(p?.auto_claim)return json({success:true,alreadyEnabled:true});
    const payload="autoclaim:"+id+":"+crypto.randomUUID();
    await env.DB.prepare("INSERT INTO star_payments(telegram_id,payload,amount,currency,status) VALUES(?,?,250,'XTR','pending')").bind(id,payload).run();
    const webhookSecret=await telegramWebhookSecret(env);
    await telegramApi(env,"setWebhook",{url:"https://crypto-miner-world.muradguseinov500.workers.dev/telegram/webhook",secret_token:webhookSecret,allowed_updates:["message","pre_checkout_query"],drop_pending_updates:false});
    const invoiceUrl=await telegramApi(env,"createInvoiceLink",{title:"Auto-claim навсегда",description:"Автоматический сбор награды после каждого 4-часового цикла майнинга. Единоразовая покупка.",payload,currency:"XTR",prices:[{label:"Auto-claim · Lifetime",amount:250}],provider_token:""});
    return json({success:true,invoiceUrl});
   }

   if(url.pathname==="/api/miner/invoice"&&req.method==="POST"){
    let body;try{body=await req.json()}catch{return json({error:"Некорректный запрос"},400)}
    const minerId=String(body.miner_id||""),id=String(u.id),prices={"pixel-miner-1":50,"pixel-miner-rare":150,"pixel-miner-epic":350,"pixel-miner-legendary":700};
    const amount=prices[minerId];if(!amount)return json({error:"Неизвестный майнер"},400);
    await player(env,u);
    const miner=await env.DB.prepare("SELECT id,max_per_player FROM miners WHERE id=?").bind(minerId).first();
    const inv=await env.DB.prepare("SELECT COALESCE(SUM(quantity),0) total,COALESCE(MAX(CASE WHEN miner_id=? THEN quantity END),0) quantity FROM inventory WHERE telegram_id=?").bind(minerId,id).first();
    if(!miner||Number(inv.total)>=10||Number(inv.quantity)>=Number(miner.max_per_player))return json({error:"Нет свободного слота или достигнут лимит майнера."},409);
    const payload="miner:"+minerId+":"+id+":"+crypto.randomUUID();
    await env.DB.prepare("INSERT INTO star_payments(telegram_id,payload,amount,currency,status) VALUES(?,?,?,'XTR','pending')").bind(id,payload,amount).run();
    const webhookSecret=await telegramWebhookSecret(env);
    await telegramApi(env,"setWebhook",{url:"https://crypto-miner-world.muradguseinov500.workers.dev/telegram/webhook",secret_token:webhookSecret,allowed_updates:["message","pre_checkout_query"],drop_pending_updates:false});
    const invoiceUrl=await telegramApi(env,"createInvoiceLink",{title:"Покупка "+minerId,description:"Майнер будет установлен на вашу ферму после подтверждения оплаты.",payload,currency:"XTR",prices:[{label:minerId+" · Mining farm",amount}],provider_token:""});
    return json({success:true,invoiceUrl,amount});
   }
   if(url.pathname==="/api/buy"&&req.method==="POST"){
    let body;try{body=await req.json()}catch{return json({error:"Некорректный запрос"},400)}
    const minerId=String(body.miner_id||"");
    const miner=await env.DB.prepare("SELECT id,price,max_per_player FROM miners WHERE id=?").bind(minerId).first();
    if(!miner)return json({error:"Неизвестный майнер"},400);
    await player(env,u);const id=String(u.id),nonce=crypto.randomUUID();
    await env.DB.prepare("INSERT OR IGNORE INTO inventory(telegram_id,miner_id,quantity) VALUES(?,?,0)").bind(id,minerId).run();
    const res=await env.DB.batch([
     env.DB.prepare("UPDATE players SET coins=coins-?,purchase_nonce=? WHERE telegram_id=? AND coins>=? AND (SELECT COALESCE(SUM(quantity),0) FROM inventory WHERE telegram_id=?)<10 AND (SELECT quantity FROM inventory WHERE telegram_id=? AND miner_id=?)<?").bind(miner.price,nonce,id,miner.price,id,id,minerId,miner.max_per_player),
     env.DB.prepare("UPDATE inventory SET quantity=quantity+1 WHERE telegram_id=? AND miner_id=? AND EXISTS(SELECT 1 FROM players WHERE telegram_id=? AND purchase_nonce=?)").bind(id,minerId,id,nonce),
     env.DB.prepare("INSERT INTO miner_instances(telegram_id,miner_id,upgrade_level) SELECT ?,?,0 WHERE EXISTS(SELECT 1 FROM players WHERE telegram_id=? AND purchase_nonce=?)").bind(id,minerId,id,nonce)
    ]);
    if(!res[0]?.meta?.changes||!res[1]?.meta?.changes||!res[2]?.meta?.changes)return json({error:"Недостаточно Coins, нет свободного слота или достигнут лимит майнера"},409);
    await env.DB.prepare("INSERT INTO transactions(telegram_id,type,asset,amount,reference) VALUES(?,'purchase','coins',?,?)").bind(id,-miner.price,minerId).run();
    if(minerId==="pixel-miner-epic"||minerId==="pixel-miner-legendary")await env.DB.prepare("UPDATE players SET auto_claim=1 WHERE telegram_id=?").bind(id).run();
    await env.DB.prepare("UPDATE players SET xp=xp+30 WHERE telegram_id=?").bind(id).run();
    return json(await player(env,u));
   }
   if(url.pathname==="/api/miner/sell"&&req.method==="POST"){
    let body;try{body=await req.json()}catch{return json({error:"Некорректный запрос"},400)}
    const instanceId=Number(body.instance_id);if(!Number.isInteger(instanceId)||instanceId<=0)return json({error:"Не выбрана ферма для продажи."},400);
    const id=String(u.id);await player(env,u);
    const owned=await env.DB.prepare("SELECT mi.instance_id,mi.miner_id,m.price,m.name FROM miner_instances mi JOIN miners m ON m.id=mi.miner_id WHERE mi.instance_id=? AND mi.telegram_id=?").bind(instanceId,id).first();
    if(!owned)return json({error:"Эта ферма уже продана или не принадлежит вам."},409);
    const p=await env.DB.prepare("SELECT mining_cycle_started_at,mining_cycle_ends_at,mining_claim_ready,mining_remainder FROM players WHERE telegram_id=?").bind(id).first();
    const now=Math.floor(Date.now()/1000),ready=Number(p?.mining_claim_ready)===1;
    let earned=0,remainder=Number(p?.mining_remainder||0),cycleStart=Number(p?.mining_cycle_started_at||now),cycleEnd=Number(p?.mining_cycle_ends_at||now+14400);
    if(!ready){const rate=await miningRate(env,id),elapsed=Math.min(14400,Math.max(0,now-cycleStart)),accrued=elapsed*rate+remainder;earned=Math.floor(accrued);remainder=accrued-earned;cycleStart=now;cycleEnd=now+14400;}
    const refund=Math.floor(Number(owned.price)*0.25),nonce=crypto.randomUUID();
    const results=await env.DB.batch([
     env.DB.prepare("UPDATE players SET purchase_nonce=? WHERE telegram_id=? AND EXISTS(SELECT 1 FROM miner_instances WHERE instance_id=? AND telegram_id=?)").bind(nonce,id,instanceId,id),
     env.DB.prepare("DELETE FROM miner_instances WHERE instance_id=? AND telegram_id=? AND EXISTS(SELECT 1 FROM players WHERE telegram_id=? AND purchase_nonce=?)").bind(instanceId,id,id,nonce),
     env.DB.prepare("UPDATE inventory SET quantity=quantity-1,upgrade_level=CASE WHEN quantity=1 THEN 0 ELSE upgrade_level END WHERE telegram_id=? AND miner_id=? AND quantity>0 AND EXISTS(SELECT 1 FROM players WHERE telegram_id=? AND purchase_nonce=?)").bind(id,owned.miner_id,id,nonce),
     env.DB.prepare("UPDATE players SET coins=coins+?,mining_remainder=?,mining_cycle_started_at=?,mining_cycle_ends_at=? WHERE telegram_id=? AND purchase_nonce=?").bind(refund+earned,remainder,cycleStart,cycleEnd,id,nonce)
    ]);
    if(!results[1]?.meta?.changes||!results[2]?.meta?.changes||!results[3]?.meta?.changes)return json({error:"Не удалось продать ферму. Обновите склад и попробуйте снова."},409);
    await env.DB.prepare("INSERT INTO transactions(telegram_id,type,asset,amount,reference) VALUES(?,'miner_sale','coins',?,?)").bind(id,refund,owned.miner_id+":instance-"+instanceId).run();
    if(earned>0)await env.DB.prepare("INSERT INTO transactions(telegram_id,type,asset,amount,reference) VALUES(?,'mining_settlement','coins',?,?)").bind(id,earned,"sale:"+owned.miner_id).run();
    const profile=await player(env,u);
    return json({...profile,sale:{miner_id:owned.miner_id,instance_id:instanceId,refund,earned}});
   }
   if(url.pathname==="/api/miner/upgrade"&&req.method==="POST"){
    let body;try{body=await req.json()}catch{return json({error:"Некорректный запрос"},400)}
    const instanceId=Number(body.instance_id);if(!Number.isInteger(instanceId)||instanceId<=0)return json({error:"Не выбран майнер для улучшения."},400);
    await player(env,u);const id=String(u.id),nonce=crypto.randomUUID();
    const current=await env.DB.prepare("SELECT mi.instance_id,mi.miner_id,mi.upgrade_level,m.name FROM miner_instances mi JOIN miners m ON m.id=mi.miner_id WHERE mi.instance_id=? AND mi.telegram_id=?").bind(instanceId,id).first();
    if(!current)return json({error:"Этот майнер не найден на вашей ферме."},404);
    if(Number(current.upgrade_level)>=5)return json({error:"У этого майнера максимальный уровень."},409);
    const cost=2500*(Number(current.upgrade_level)+1),next=Number(current.upgrade_level)+1;
    const res=await env.DB.batch([
     env.DB.prepare("UPDATE players SET coins=coins-?,purchase_nonce=? WHERE telegram_id=? AND coins>=?").bind(cost,nonce,id,cost),
     env.DB.prepare("UPDATE miner_instances SET upgrade_level=upgrade_level+1 WHERE instance_id=? AND telegram_id=? AND upgrade_level=? AND EXISTS(SELECT 1 FROM players WHERE telegram_id=? AND purchase_nonce=?)").bind(instanceId,id,current.upgrade_level,id,nonce)
    ]);
    if(!res[0]?.meta?.changes||!res[1]?.meta?.changes)return json({error:"Недостаточно Coins или уровень майнера уже изменился."},409);
    await env.DB.prepare("INSERT INTO transactions(telegram_id,type,asset,amount,reference) VALUES(?,'upgrade','coins',?,?)").bind(id,-cost,current.miner_id+":instance-"+instanceId+":level-"+next).run();
    await env.DB.prepare("UPDATE players SET xp=xp+40 WHERE telegram_id=?").bind(id).run();
    return json(await player(env,u));
   }
   if(url.pathname==="/api/upgrade"&&req.method==="POST")return json({error:"Выберите конкретный майнер в инвентаре для улучшения."},400);
   if(url.pathname==="/api/tasks"&&req.method==="GET"){
    const id=String(u.id),day=new Date().toISOString().slice(0,10);await player(env,u);
    const claims=await env.DB.prepare("SELECT task_id FROM daily_claims WHERE telegram_id=? AND claim_date=?").bind(id,day).all();
    const claimed=new Set((claims.results||[]).map(x=>x.task_id));
    const inv=await env.DB.prepare("SELECT COALESCE(SUM(quantity),0) quantity FROM inventory WHERE telegram_id=?").bind(id).first();
    const game=await env.DB.prepare("SELECT COUNT(*) count,COALESCE(MAX(score),0) best FROM game_sessions WHERE telegram_id=? AND game_date=? AND completed_at IS NOT NULL").bind(id,day).first();
    const tasks=[
     {id:"daily_login",title:"Ежедневный вход",description:"Забери награду за посещение игры сегодня.",reward:50,available:true},
     {id:"mining_setup",title:"Майнинг запущен",description:"Установи хотя бы один майнер на своей ферме.",reward:50,available:(inv.quantity||0)>0},
     {id:"pixel_tap",title:"Аркадный пилот",description:"Заверши раунд Pixel Tap и набери минимум 15 нажатий.",reward:100,available:(game.best||0)>=15}
    ].map(t=>({...t,done:claimed.has(t.id)}));
    return json({date:day,tasks,playsToday:game.count||0,playsLeft:Math.max(0,3-(game.count||0))});
   }
   if(url.pathname==="/api/social-tasks"&&req.method==="GET"){
    const id=String(u.id);await player(env,u);
    const claim=await env.DB.prepare("SELECT claimed_at FROM social_task_claims WHERE telegram_id=? AND task_id='telegram_channel'").bind(id).first();
    return json({tasks:[{id:"telegram_channel",done:!!claim,reward:1000,xp:25},{id:"x_follow",done:false,available:false}]});
   }
   if(url.pathname==="/api/social-tasks"&&req.method==="POST"){
    let body;try{body=await req.json()}catch{return json({error:"Некорректный запрос"},400)}
    const id=String(u.id),task=String(body.task_id||"");
    if(task!=="telegram_channel")return json({error:"Это задание пока недоступно"},400);
    await player(env,u);
    const existing=await env.DB.prepare("SELECT 1 FROM social_task_claims WHERE telegram_id=? AND task_id=?").bind(id,task).first();
    if(existing)return json({error:"Награда за подписку уже получена"},409);
    let membership;
    try{
     const check=await fetch("https://api.telegram.org/bot"+env.BOT_TOKEN+"/getChatMember?chat_id="+encodeURIComponent("@crypto_miner_world")+"&user_id="+encodeURIComponent(id));
     membership=await check.json();
    }catch{return json({error:"Не удалось связаться с Telegram. Попробуй ещё раз."},502)}
    if(!membership?.ok)return json({error:"Telegram не разрешил проверить канал. Проверь, что бот @CryptoMinerWorld_bot добавлен администратором канала."},502);
    const member=membership.result||{},isMember=["member","administrator","creator"].includes(member.status)||(member.status==="restricted"&&member.is_member===true);
    if(!isMember)return json({error:"Подписка не найдена. Подпишись на @crypto_miner_world и нажми «Проверить» ещё раз."},403);
    const inserted=await env.DB.prepare("INSERT OR IGNORE INTO social_task_claims(telegram_id,task_id,reward_coins,reward_xp) VALUES(?,?,1000,25)").bind(id,task).run();
    if(!inserted.meta?.changes)return json({error:"Награда за подписку уже получена"},409);
    try{
     await env.DB.batch([
      env.DB.prepare("UPDATE players SET coins=coins+1000 WHERE telegram_id=?").bind(id),
      env.DB.prepare("INSERT INTO transactions(telegram_id,type,asset,amount,reference) VALUES(?,'social_task_reward','coins',1000,'telegram_channel')").bind(id),
      env.DB.prepare("UPDATE players SET xp=xp+25 WHERE telegram_id=?").bind(id),
      env.DB.prepare("INSERT INTO transactions(telegram_id,type,asset,amount,reference) VALUES(?,'social_task_reward','xp',25,'telegram_channel')").bind(id)
     ]);
    }catch(e){await env.DB.prepare("DELETE FROM social_task_claims WHERE telegram_id=? AND task_id=?").bind(id,task).run();throw e}
    return json({success:true,reward:1000,xp:25,task_id:task,profile:await player(env,u)});
   }

   if(url.pathname==="/api/admin/sponsor-tasks"&&req.method==="GET"){
    const admins=String(env.SPONSOR_ADMIN_IDS||"").split(",").map(x=>x.trim()).filter(Boolean);
    if(!admins.includes(String(u.id)))return json({error:"Доступ закрыт. Настройте SPONSOR_ADMIN_IDS в переменных Worker."},403);
    const rows=await env.DB.prepare("SELECT t.*, (SELECT COUNT(*) FROM sponsor_task_claims c WHERE c.task_id=t.task_id AND c.status IN ('pending','approved')) claim_count FROM sponsor_tasks t WHERE t.deleted_at IS NULL ORDER BY t.created_at DESC LIMIT 200").all();
    return json({tasks:rows.results||[]});
   }

   if(url.pathname==="/api/admin/sponsor-tasks/delete"&&req.method==="POST"){
    const admins=String(env.SPONSOR_ADMIN_IDS||"").split(",").map(x=>x.trim()).filter(Boolean);
    if(!admins.includes(String(u.id)))return json({error:"Доступ закрыт."},403);
    let body;try{body=await req.json()}catch{return json({error:"Некорректный запрос"},400)}
    const taskId=String(body.task_id||"").trim();
    if(!taskId)return json({error:"Не указан идентификатор задания."},400);
    const task=await env.DB.prepare("SELECT task_id,title,status FROM sponsor_tasks WHERE task_id=? AND deleted_at IS NULL").bind(taskId).first();
    if(!task)return json({error:"Задание не найдено или уже удалено."},404);
    const result=await env.DB.prepare("UPDATE sponsor_tasks SET deleted_at=unixepoch(),status='paused',updated_at=unixepoch() WHERE task_id=? AND deleted_at IS NULL").bind(taskId).run();
    if(!result.meta?.changes)return json({error:"Задание уже удалено."},409);
    await env.DB.prepare("INSERT INTO sponsor_admin_audit(admin_id,action,task_id,details) VALUES(?,?,?,?)").bind(String(u.id),"task_deleted",taskId,JSON.stringify({title:task.title,previous_status:task.status})).run();
    return json({success:true,task_id:taskId});
   }
   if(url.pathname==="/api/admin/sponsor-audit"&&req.method==="GET"){
    const admins=String(env.SPONSOR_ADMIN_IDS||"").split(",").map(x=>x.trim()).filter(Boolean);
    if(!admins.includes(String(u.id)))return json({error:"Доступ закрыт."},403);
    const rows=await env.DB.prepare("SELECT id,admin_id,action,task_id,target_telegram_id,details,created_at FROM sponsor_admin_audit ORDER BY id DESC LIMIT 100").all();
    return json({events:rows.results||[]});
   }
   if(url.pathname==="/api/admin/sponsor-tasks"&&req.method==="POST"){
    const admins=String(env.SPONSOR_ADMIN_IDS||"").split(",").map(x=>x.trim()).filter(Boolean);
    if(!admins.includes(String(u.id)))return json({error:"Доступ закрыт. Настройте SPONSOR_ADMIN_IDS в переменных Worker."},403);
    let body;try{body=await req.json()}catch{return json({error:"Некорректный запрос"},400)}
    const title=String(body.title||"").trim(),description=String(body.description||"").trim(),sponsor=String(body.sponsor_name||"").trim();
    const taskId=String(body.task_id||crypto.randomUUID().replace(/-/g,"").slice(0,16)).toLowerCase();
    const taskType=String(body.task_type||"custom"),verification=String(body.verification_type||"manual_review"),target=body.verification_target==null?null:String(body.verification_target).trim(),link=body.link_url==null||body.link_url===""?null:String(body.link_url).trim();
    const rewardCoins=Math.max(0,Math.floor(Number(body.reward_coins)||0)),rewardXp=Math.max(0,Math.floor(Number(body.reward_xp)||0));
    const starts=body.starts_at==null||body.starts_at===""?null:Math.floor(Number(body.starts_at)),ends=body.ends_at==null||body.ends_at===""?null:Math.floor(Number(body.ends_at)),maxClaims=body.max_claims==null||body.max_claims===""?null:Math.floor(Number(body.max_claims));
    const status=["draft","active","paused"].includes(body.status)?body.status:"draft";
    if(!title||title.length>100||description.length>500||!(/^[a-z0-9_-]{3,48}$/).test(taskId))return json({error:"Проверьте название, описание и идентификатор задания."},400);
    if(!["telegram_subscription","social_follow","website_visit","app_install","registration","custom"].includes(taskType))return json({error:"Неизвестный тип задания."},400);
    if(!["telegram_member","manual_review"].includes(verification))return json({error:"Неизвестный способ проверки."},400);
    if(verification==="telegram_member"&&!target)return json({error:"Для Telegram-подписки укажите verification_target, например @channel."},400);
    if(link&&(!link.startsWith("https://")||link.length>500))return json({error:"Ссылка должна начинаться с https://."},400);
    if((starts!==null&&!Number.isFinite(starts))||(ends!==null&&!Number.isFinite(ends))||(maxClaims!==null&&(!Number.isFinite(maxClaims)||maxClaims<1)))return json({error:"Некорректные даты или лимит."},400);
    if(starts!==null&&ends!==null&&ends<=starts)return json({error:"Дата окончания должна быть позже даты начала."},400);
    try{
     await env.DB.prepare("INSERT INTO sponsor_tasks(task_id,sponsor_name,title,description,task_type,verification_type,verification_target,link_url,reward_coins,reward_xp,starts_at,ends_at,max_claims,status) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)").bind(taskId,sponsor,title,description,taskType,verification,target,link,rewardCoins,rewardXp,starts,ends,maxClaims,status).run();
     await env.DB.prepare("INSERT INTO sponsor_admin_audit(admin_id,action,task_id,details) VALUES(?,?,?,?)").bind(String(u.id),"task_created",taskId,JSON.stringify({title,sponsor_name:sponsor,status,reward_coins:rewardCoins,reward_xp:rewardXp})).run();
    }catch(e){return json({error:"Не удалось создать задание. Возможно, такой task_id уже существует."},409)}
    return json({success:true,task_id:taskId,status});
   }
   if(url.pathname==="/api/admin/sponsor-tasks/review"&&req.method==="GET"){
    const admins=String(env.SPONSOR_ADMIN_IDS||"").split(",").map(x=>x.trim()).filter(Boolean);
    if(!admins.includes(String(u.id)))return json({error:"Доступ закрыт. Настройте SPONSOR_ADMIN_IDS в переменных Worker."},403);
    const rows=await env.DB.prepare("SELECT c.task_id,c.telegram_id,c.status,c.reward_coins,c.reward_xp,c.submitted_at,t.title,t.sponsor_name FROM sponsor_task_claims c JOIN sponsor_tasks t ON t.task_id=c.task_id WHERE c.status='pending' ORDER BY c.submitted_at ASC LIMIT 200").all();
    return json({claims:rows.results||[]});
   }
   if(url.pathname==="/api/admin/sponsor-tasks/review"&&req.method==="POST"){
    const admins=String(env.SPONSOR_ADMIN_IDS||"").split(",").map(x=>x.trim()).filter(Boolean);
    if(!admins.includes(String(u.id)))return json({error:"Доступ закрыт. Настройте SPONSOR_ADMIN_IDS в переменных Worker."},403);
    let body;try{body=await req.json()}catch{return json({error:"Некорректный запрос"},400)}
    const taskId=String(body.task_id||""),telegramId=String(body.telegram_id||""),decision=String(body.decision||"");
    if(!taskId||!telegramId||!["approve","reject"].includes(decision))return json({error:"Укажите task_id, telegram_id и decision approve/reject."},400);
    const claim=await env.DB.prepare("SELECT * FROM sponsor_task_claims WHERE task_id=? AND telegram_id=? AND status='pending'").bind(taskId,telegramId).first();
    if(!claim)return json({error:"Ожидающая заявка не найдена."},404);
    if(decision==="reject"){
     await env.DB.prepare("UPDATE sponsor_task_claims SET status='rejected',reviewed_at=unixepoch(),reviewer_id=? WHERE task_id=? AND telegram_id=? AND status='pending'").bind(String(u.id),taskId,telegramId).run();
     await env.DB.prepare("INSERT INTO sponsor_admin_audit(admin_id,action,task_id,target_telegram_id) VALUES(?,?,?,?)").bind(String(u.id),"claim_rejected",taskId,telegramId).run();
     return json({success:true,status:"rejected"});
    }
    const updated=await env.DB.prepare("UPDATE sponsor_task_claims SET status='approved',reviewed_at=unixepoch(),reviewer_id=? WHERE task_id=? AND telegram_id=? AND status='pending'").bind(String(u.id),taskId,telegramId).run();
    if(!updated.meta?.changes)return json({error:"Заявка уже обработана."},409);
    try{
     const statements=[];
     if(claim.reward_coins>0){statements.push(env.DB.prepare("UPDATE players SET coins=coins+? WHERE telegram_id=?").bind(claim.reward_coins,telegramId));statements.push(env.DB.prepare("INSERT INTO transactions(telegram_id,type,asset,amount,reference) VALUES(?,'sponsor_task_reward','coins',?,?)").bind(telegramId,claim.reward_coins,taskId))}
     if(claim.reward_xp>0){statements.push(env.DB.prepare("UPDATE players SET xp=xp+? WHERE telegram_id=?").bind(claim.reward_xp,telegramId));statements.push(env.DB.prepare("INSERT INTO transactions(telegram_id,type,asset,amount,reference) VALUES(?,'sponsor_task_reward','xp',?,?)").bind(telegramId,claim.reward_xp,taskId))}
     if(statements.length)await env.DB.batch(statements);
    }catch(e){await env.DB.prepare("UPDATE sponsor_task_claims SET status='pending',reviewed_at=NULL,reviewer_id=NULL WHERE task_id=? AND telegram_id=?").bind(taskId,telegramId).run();throw e}
    await env.DB.prepare("INSERT INTO sponsor_admin_audit(admin_id,action,task_id,target_telegram_id,details) VALUES(?,?,?,?,?)").bind(String(u.id),"claim_approved",taskId,telegramId,JSON.stringify({reward_coins:claim.reward_coins,reward_xp:claim.reward_xp})).run();
    return json({success:true,status:"approved",reward_coins:claim.reward_coins,reward_xp:claim.reward_xp});
   }

   if(url.pathname==="/api/sponsor-tasks"&&req.method==="GET"){
    const id=String(u.id);await player(env,u);
    const rows=await env.DB.prepare("SELECT t.task_id,t.sponsor_name,t.title,t.description,t.task_type,t.verification_type,t.link_url,t.reward_coins,t.reward_xp,t.max_claims,c.status claim_status,(SELECT COUNT(*) FROM sponsor_task_claims x WHERE x.task_id=t.task_id AND x.status IN ('pending','approved')) claim_count FROM sponsor_tasks t LEFT JOIN sponsor_task_claims c ON c.task_id=t.task_id AND c.telegram_id=? WHERE t.deleted_at IS NULL AND t.status='active' AND (t.starts_at IS NULL OR t.starts_at<=unixepoch()) AND (t.ends_at IS NULL OR t.ends_at>unixepoch()) ORDER BY t.created_at DESC LIMIT 100").bind(id).all();
    const tasks=(rows.results||[]).map(t=>({...t,available:!t.claim_status&&(t.max_claims===null||t.claim_count<t.max_claims)}));
    return json({tasks});
   }
   if(url.pathname==="/api/sponsor-tasks"&&req.method==="POST"){
    let body;try{body=await req.json()}catch{return json({error:"Некорректный запрос"},400)}
    const id=String(u.id),taskId=String(body.task_id||"");await player(env,u);
    const task=await env.DB.prepare("SELECT * FROM sponsor_tasks WHERE task_id=? AND status='active' AND (starts_at IS NULL OR starts_at<=unixepoch()) AND (ends_at IS NULL OR ends_at>unixepoch())").bind(taskId).first();
    if(!task)return json({error:"Задание недоступно или срок его действия закончился."},404);
    const existing=await env.DB.prepare("SELECT status FROM sponsor_task_claims WHERE task_id=? AND telegram_id=?").bind(taskId,id).first();
    if(existing)return json({error:existing.status==="approved"?"Награда уже получена.":existing.status==="pending"?"Заявка уже находится на проверке.":"Заявка по этому заданию уже была рассмотрена."},409);
    if(task.max_claims!==null){const count=await env.DB.prepare("SELECT COUNT(*) count FROM sponsor_task_claims WHERE task_id=? AND status IN ('pending','approved')").bind(taskId).first();if((count.count||0)>=task.max_claims)return json({error:"Лимит выполнений этого задания исчерпан."},409)}
    if(task.verification_type==="telegram_member"){
     let membership;try{const check=await fetch("https://api.telegram.org/bot"+env.BOT_TOKEN+"/getChatMember?chat_id="+encodeURIComponent(task.verification_target)+"&user_id="+encodeURIComponent(id));membership=await check.json()}catch{return json({error:"Не удалось связаться с Telegram. Попробуйте ещё раз."},502)}
     if(!membership?.ok)return json({error:"Telegram не смог проверить подписку. Убедитесь, что бот добавлен администратором канала спонсора."},502);
     const member=membership.result||{},isMember=["member","administrator","creator"].includes(member.status)||(member.status==="restricted"&&member.is_member===true);
     if(!isMember)return json({error:"Подписка не найдена. Выполните условие и попробуйте снова."},403);
    }
    const claimStatus=task.verification_type==="manual_review"?"pending":"approved";
    const inserted=await env.DB.prepare("INSERT OR IGNORE INTO sponsor_task_claims(task_id,telegram_id,status,reward_coins,reward_xp) VALUES(?,?,?,?,?)").bind(taskId,id,claimStatus,task.reward_coins,task.reward_xp).run();
    if(!inserted.meta?.changes)return json({error:"Заявка уже существует."},409);
    if(claimStatus==="approved"){
     try{
      const statements=[];
      if(task.reward_coins>0){statements.push(env.DB.prepare("UPDATE players SET coins=coins+? WHERE telegram_id=?").bind(task.reward_coins,id));statements.push(env.DB.prepare("INSERT INTO transactions(telegram_id,type,asset,amount,reference) VALUES(?,'sponsor_task_reward','coins',?,?)").bind(id,task.reward_coins,taskId))}
      if(task.reward_xp>0){statements.push(env.DB.prepare("UPDATE players SET xp=xp+? WHERE telegram_id=?").bind(task.reward_xp,id));statements.push(env.DB.prepare("INSERT INTO transactions(telegram_id,type,asset,amount,reference) VALUES(?,'sponsor_task_reward','xp',?,?)").bind(id,task.reward_xp,taskId))}
      if(statements.length)await env.DB.batch(statements);
     }catch(e){await env.DB.prepare("DELETE FROM sponsor_task_claims WHERE task_id=? AND telegram_id=?").bind(taskId,id).run();throw e}
    }
    return json({success:true,status:claimStatus,reward:task.reward_coins,xp:task.reward_xp,task_id:taskId});
   }
   if(url.pathname==="/api/tasks/claim"&&req.method==="POST"){
    let body;try{body=await req.json()}catch{return json({error:"Некорректный запрос"},400)}
    const id=String(u.id),day=new Date().toISOString().slice(0,10),task=String(body.task_id||"");
    await player(env,u);
    let reward=0,available=false;
    if(task==="daily_login"){reward=50;available=true}
    if(task==="mining_setup"){reward=50;const q=await env.DB.prepare("SELECT COALESCE(SUM(quantity),0) quantity FROM inventory WHERE telegram_id=?").bind(id).first();available=(q.quantity||0)>0}
    if(task==="pixel_tap"){reward=100;const q=await env.DB.prepare("SELECT COUNT(*) count FROM game_sessions WHERE telegram_id=? AND game_date=? AND completed_at IS NOT NULL AND score>=15").bind(id,day).first();available=(q.count||0)>0}
    if(!reward)return json({error:"Неизвестное задание"},400);
    if(!available)return json({error:"Сначала выполни условие задания"},409);
    const inserted=await env.DB.prepare("INSERT OR IGNORE INTO daily_claims(telegram_id,claim_date,task_id,reward) VALUES(?,?,?,?)").bind(id,day,task,reward).run();
    if(!inserted.meta?.changes)return json({error:"Награда за сегодня уже получена"},409);
    await env.DB.prepare("UPDATE players SET coins=coins+? WHERE telegram_id=?").bind(reward,id).run();
    await env.DB.prepare("INSERT INTO transactions(telegram_id,type,asset,amount,reference) VALUES(?,'task_reward','coins',?,?)").bind(id,reward,task).run();
    await env.DB.prepare("UPDATE players SET xp=xp+10 WHERE telegram_id=?").bind(id).run();
    return json({success:true,reward,task_id:task,profile:await player(env,u)});
   }
   if(url.pathname==="/api/game/start"&&req.method==="POST"){
    const id=String(u.id),day=new Date().toISOString().slice(0,10),now=Math.floor(Date.now()/1000);
    const count=await env.DB.prepare("SELECT COUNT(*) count FROM game_sessions WHERE telegram_id=? AND game_date=? AND completed_at IS NOT NULL").bind(id,day).first();
    if((count.count||0)>=3)return json({error:"На сегодня закончились 3 попытки. Возвращайся завтра!"},429);
    const active=await env.DB.prepare("SELECT id FROM game_sessions WHERE telegram_id=? AND completed_at IS NULL AND started_at>? LIMIT 1").bind(id,now-30).first();
    if(active)return json({error:"У тебя уже идёт игровой раунд"},409);
    const session=crypto.randomUUID();
    await env.DB.prepare("INSERT INTO game_sessions(id,telegram_id,game_date,started_at) VALUES(?,?,?,?)").bind(session,id,day,now).run();
    return json({session_id:session,duration:10,playsLeft:2-(count.count||0)});
   }
   if(url.pathname==="/api/game/finish"&&req.method==="POST"){
    let body;try{body=await req.json()}catch{return json({error:"Некорректный запрос"},400)}
    const id=String(u.id),session=String(body.session_id||""),now=Math.floor(Date.now()/1000),taps=Math.max(0,Math.min(100,Math.floor(Number(body.taps)||0)));
    const s=await env.DB.prepare("SELECT * FROM game_sessions WHERE id=? AND telegram_id=?").bind(session,id).first();
    if(!s)return json({error:"Игровая сессия не найдена"},404);
    if(s.completed_at)return json({error:"Этот раунд уже завершён"},409);
    if(now-s.started_at<9||now-s.started_at>30)return json({error:"Раунд должен длиться 10 секунд. Попробуй ещё раз."},409);
    const reward=Math.min(100,Math.floor(taps/10)*10);
    const upd=await env.DB.prepare("UPDATE game_sessions SET completed_at=?,score=?,reward=? WHERE id=? AND telegram_id=? AND completed_at IS NULL").bind(now,taps,reward,session,id).run();
    if(!upd.meta?.changes)return json({error:"Раунд уже был засчитан"},409);
    if(reward>0){await env.DB.prepare("UPDATE players SET coins=coins+? WHERE telegram_id=?").bind(reward,id).run();await env.DB.prepare("INSERT INTO transactions(telegram_id,type,asset,amount,reference) VALUES(?,'game_reward','coins',?,?)").bind(id,reward,"pixel_tap").run()}
    await env.DB.prepare("UPDATE players SET xp=xp+? WHERE telegram_id=?").bind(Math.min(25,5+Math.floor(taps/5)),id).run();
    return json({success:true,score:taps,reward,profile:await player(env,u)});
   }
   return json({error:"Маршрут не найден"},404);
  }catch(e){return json({error:"Внутренняя ошибка сервера",detail:String(e?.message||e)},500)}
 }
 if(url.pathname==="/"||url.pathname==="/index.html")return new Response(HTML,{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store"}});
 if(url.pathname==="/styles.css")return new Response(CSS,{headers:{"Content-Type":"text/css; charset=utf-8","Cache-Control":"no-store"}});
 if(url.pathname==="/app.js")return new Response(APP,{headers:{"Content-Type":"application/javascript; charset=utf-8","Cache-Control":"no-store"}});
 return new Response("Not found",{status:404});
},async scheduled(event,env,ctx){if(event.cron==="* * * * *")await processAllMiningCycles(env);if(event.cron==="5 0 * * 1")await settleWeeklyRewards(env);if(event.cron==="0 0 * * *")await settleMonthlyReferralRewards(env);await settleSeason(env)}};
