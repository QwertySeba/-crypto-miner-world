import math
import pathlib
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]
WORKER = (ROOT / "worker.js").read_text()
APP = (ROOT / "public" / "app.js").read_text()
MIGRATION = (ROOT / "migrations" / "0003_economy_test.sql").read_text()

INCOMES = [7.2, 23, 71, 202, 458]
PRICES = [500, 2500, 8000, 22000, 45000]
UPGRADE_RATES = [0.10, 0.15, 0.20, 0.25, 0.30]
BASE = {1: 1.0, 2: 1.12, 3: 1.28, 4: 1.48, 5: 1.75}


def miner_income(base_income, level):
    return base_income * (1.08 ** level)


def upgrade_cost(price, current_level):
    next_level = current_level + 1
    return 0 if next_level > 5 else math.ceil(price * UPGRADE_RATES[next_level - 1])


def base_upgrade_cost(raw_hourly, current_level):
    next_level = current_level + 1
    if next_level > 5:
        return 0
    minimum = {2: 500, 3: 1000, 4: 2000, 5: 4000}[next_level]
    return max(minimum, math.ceil(raw_hourly * (BASE[next_level] - BASE[current_level]) * 336))


class EconomyModelTests(unittest.TestCase):
    def test_catalog_never_reduces_base_income(self):
        live = [3, 18, 65, 200, 450]
        self.assertEqual(len(INCOMES), 5)
        for new, old in zip(INCOMES, live):
            self.assertGreaterEqual(new, old)

    def test_upgrade_multiplier_levels(self):
        expected = [1, 1.08, 1.1664, 1.259712, 1.36048896, 1.4693280768]
        for level, multiplier in enumerate(expected):
            self.assertAlmostEqual(1.08 ** level, multiplier, places=9)

    def test_upgrade_costs_are_percent_of_base_price(self):
        self.assertEqual([upgrade_cost(500, i) for i in range(5)], [50, 75, 100, 125, 150])
        self.assertEqual([upgrade_cost(45000, i) for i in range(5)], [4500, 6750, 9000, 11250, 13500])
        self.assertEqual(upgrade_cost(500, 5), 0)

    def test_base_cost_formula_and_floors(self):
        self.assertEqual(base_upgrade_cost(0, 1), 500)
        self.assertEqual(base_upgrade_cost(72, 1), 2904)
        self.assertEqual(base_upgrade_cost(72, 2), 3871)
        self.assertEqual(base_upgrade_cost(72, 3), 4839)
        self.assertEqual(base_upgrade_cost(72, 4), 6532)
        self.assertEqual(base_upgrade_cost(72, 5), 0)

    def test_mature_farm_income(self):
        raw_hourly = 10 * miner_income(458, 5)
        effective = raw_hourly * BASE[5]
        self.assertAlmostEqual(effective, 11776.664535552, places=5)

    def test_worker_uses_server_side_economy_helpers(self):
        self.assertIn("function economyUpgradeCost", WORKER)
        self.assertIn("function economyBaseCost", WORKER)
        self.assertIn("function rawFarmHourlyIncome", WORKER)
        self.assertIn("const refund=Math.floor(Number(owned.price)*0.30)", WORKER)
        self.assertNotIn("const cost=2500*(Number(current.upgrade_level)+1)", WORKER)
        self.assertNotIn("prices={2:5000,3:15000,4:40000,5:100000}", WORKER)

    def test_active_cycle_rate_is_preserved_and_then_released(self):
        self.assertIn("ALTER TABLE players ADD COLUMN mining_cycle_rate REAL", MIGRATION)
        self.assertIn("SET mining_cycle_rate = (", MIGRATION)
        self.assertIn("mining_cycle_rate=NULL", WORKER)
        self.assertIn("miningCycleRatePerHour", WORKER)
        self.assertIn("miningCycleRatePerHour", APP)

    def test_frontend_uses_server_returned_instance_economy(self):
        self.assertIn("x.saleRefund", APP)
        self.assertIn("x.nextUpgradeCost", APP)
        self.assertIn("x.incomePerHour", APP)
        self.assertIn("upgradePaybackHours", WORKER)
        self.assertIn("baseUpgradePaybackHours", WORKER)
        self.assertIn("Окупаемость улучшения:", APP)
        self.assertNotIn("level*1.5", APP)
        self.assertNotIn("price)*0.25", APP)



    def test_shop_payback_uses_16_hour_reference_activity(self):
        self.assertIn('paybackHours/16', APP)
        self.assertIn('days @ 16h/day', APP)
        self.assertNotIn('paybackHours/24', APP)

    def test_active_ui_has_no_gameplay_prompts_or_labels(self):
        self.assertNotIn("Открой игру", APP)
        self.assertNotIn('game_session:"Game completed"', APP)
        self.assertNotIn('game_session:"Завершена игра"', APP)

    def test_shop_uses_server_returned_purchase_economics(self):
        self.assertIn("purchaseIncomePerHour", WORKER)
        self.assertIn("purchaseIncomePerCycle", WORKER)
        self.assertIn("purchasePaybackHours", WORKER)
        self.assertIn("Number(m.purchaseIncomePerHour||0)", APP)
        self.assertNotIn("Number(m.income_per_hour??Number(m.power)*0.30)", APP)

    def test_inventory_uses_server_authoritative_refund_and_upgrade_values(self):
        self.assertIn("Number(x.saleRefund||0)", APP)
        self.assertIn("Number(x.nextUpgradeCost||0)", APP)
        self.assertNotIn("Math.floor(Number(m.price)*0.30)", APP)

    def test_inventory_displays_server_farm_hourly_and_cycle_income(self):
        self.assertIn('id="inventoryRate"', (ROOT / "public" / "index.html").read_text())
        self.assertIn('id="inventoryCycleIncome"', (ROOT / "public" / "index.html").read_text())
        self.assertIn('Number(state.ratePerHour||0).toFixed(2)', APP)
        self.assertIn('(Number(state.ratePerHour||0)*4).toFixed(2)', APP)

    def test_migration_snapshots_unsettled_legacy_cycle_before_catalog_update(self):
        import sqlite3

        db = sqlite3.connect(":memory:")
        db.executescript("""
            CREATE TABLE players(
                telegram_id TEXT PRIMARY KEY,
                base_level INTEGER NOT NULL,
                mining_cycle_started_at INTEGER NOT NULL,
                mining_claim_ready INTEGER NOT NULL
            );
            CREATE TABLE miners(id TEXT PRIMARY KEY, income_per_hour REAL, power REAL);
            CREATE TABLE miner_instances(telegram_id TEXT, miner_id TEXT, upgrade_level INTEGER);
            INSERT INTO players VALUES('active',5,1000,0),('ready',2,1000,1);
            INSERT INTO miners VALUES
                ('pixel-miner-1',3,10),
                ('pixel-miner-rare',18,25),
                ('pixel-miner-epic',65,60),
                ('pixel-miner-legendary',200,150),
                ('pixel-miner-mythic',450,300);
            INSERT INTO miner_instances VALUES
                ('active','pixel-miner-1',2),
                ('active','pixel-miner-mythic',5),
                ('ready','pixel-miner-rare',0);
        """)
        db.executescript(MIGRATION)
        active_rate = db.execute(
            "SELECT mining_cycle_rate FROM players WHERE telegram_id='active'"
        ).fetchone()[0]
        ready_rate = db.execute(
            "SELECT mining_cycle_rate FROM players WHERE telegram_id='ready'"
        ).fetchone()[0]
        # Old rate: ((3 + 2*1.5) + (450 + 5*1.5)) * 1.70 / 3600.
        self.assertAlmostEqual(active_rate, 463.5 * 1.70 / 3600, places=9)
        self.assertIsNone(ready_rate)
        catalog = dict(db.execute("SELECT id,income_per_hour FROM miners"))
        self.assertEqual(catalog["pixel-miner-1"], 7.2)
        self.assertEqual(catalog["pixel-miner-mythic"], 458)

    def test_miner_upgrade_payback_uses_active_mining_hours(self):
        cost = upgrade_cost(500, 0)
        incremental_hourly = 7.2 * 0.08
        active_hours = cost / incremental_hourly
        self.assertAlmostEqual(active_hours / 16, 5.4253472222, places=6)

    def test_base_upgrade_payback_is_21_days_at_reference_activity(self):
        cost = base_upgrade_cost(72, 1)
        incremental_hourly = 72 * (BASE[2] - BASE[1])
        active_hours = cost / incremental_hourly
        self.assertAlmostEqual(active_hours / 16, 21.0069444444, places=6)


if __name__ == "__main__":
    unittest.main()


class LocalizationStartupTests(unittest.TestCase):
    def test_saved_language_is_applied_on_initial_page_load(self):
        language_call = APP.rfind("applyLanguage();")
        initial_render = APP.rfind("render();load();")
        self.assertGreaterEqual(language_call, 0, "applyLanguage must be called during startup")
        self.assertGreaterEqual(initial_render, 0, "initial render/load must exist")
        self.assertLess(language_call, initial_render, "applyLanguage must run before initial render/load")

    def test_profile_and_auto_claim_static_labels_have_language_targets(self):
        html = (ROOT / "public" / "index.html").read_text()
        for element_id in ("autoClaimFootnote", "profileSubtitle", "snapshotCurrentScoreLabel", "snapshotBestScoreLabel"):
            self.assertIn(f'id="{element_id}"', html)
            self.assertIn(element_id, APP)

class DynamicLocalizationTests(unittest.TestCase):
    def test_referral_token_heading_has_english_translation(self):
        self.assertIn('"ТОКЕНЫ ЗА РЕФЕРАЛЬНЫЙ ВКЛАД":"TOKENS FOR REFERRAL CONTRIBUTION"', APP)
    def test_referral_rows_use_language_aware_total_and_active_labels(self):
        self.assertIn('currentLanguage==="en"?" total":" всего"', APP)
        self.assertIn('currentLanguage==="en"?" active":" активных"', APP)
    def test_referral_description_is_language_aware(self):
        self.assertIn('An active referral is an invited player', APP)
        self.assertIn('Each account is credited to one referrer only.', APP)
    def test_weekly_and_season_rank_lines_are_language_aware(self):
        self.assertIn('Your rank: #', APP)
        self.assertIn('XP this week', APP)
        self.assertIn('season XP', APP)
    def test_language_switch_refreshes_dynamic_leaderboards_and_referrals(self):
        self.assertIn('if(state.leaderboard)refreshLeaderboard', APP)
        self.assertIn('if(state.referrals)refreshReferrals', APP)
        self.assertIn('if(state.season)refreshSeason', APP)


class LocalizationCoverageTests(unittest.TestCase):
    def test_snapshot_analytics_and_historical_labels_have_english_translations(self):
        required = ["Исторические события", "Категории событий", "Исторический вклад прежней версии", "Покупки за Stars", "Улучшения майнеров", "Продажи майнеров", "Прямые рефералы", "Квалифицированные рефералы", "История событий пока пуста.", "Дата Snapshot и формула распределения пока не объявлены"]
        for phrase in required:
            self.assertIn(f'"{phrase}":', APP, f"Missing English translation: {phrase}")

    def test_mining_and_base_status_labels_have_english_translations(self):
        required = ["ГОТОВО К СБОРУ", "4-часовой цикл завершён. Заберите Coins.", "Цикл майнинга · 4 часа", "АВТОСБОР АКТИВЕН · НАВСЕГДА", "РАЗВИТИЕ БАЗЫ", "УРОВЕНЬ БАЗЫ ", "Окупаемость улучшения базы: "]
        for phrase in required:
            self.assertIn(f'"{phrase}":', APP, f"Missing English translation: {phrase}")

    def test_sponsor_admin_labels_have_english_translations(self):
        required = ["Создавай задания и проверяй заявки игроков. Публикация активирует задание сразу.", "Лимит участников (обязательно для публикации, максимум 1000)", "Без спонсора", "Заявка одобрена", "Заявка отклонена", "Задание удалено"]
        for phrase in required:
            self.assertIn(f'"{phrase}":', APP, f"Missing English translation: {phrase}")

    def test_legacy_achievement_labels_are_not_mistranslated_into_russian(self):
        self.assertIn('"Аркадный пилот":"Arcade Pilot (legacy achievement)"', APP)
        self.assertIn('"Первый шаг проекта":"First project step"', APP)


class LocalizationFallbackCoverageTests(unittest.TestCase):
    def test_leaderboard_and_referral_empty_states_are_translated(self):
        required = ["Загружаем рейтинг…", "Пока нет участников рейтинга.", "Загружаем рейтинг рефоводов…", "Пока нет активных рефералов. Поделись своей ссылкой!", "Загружаем сезонный рейтинг…"]
        for phrase in required:
            self.assertIn(f'"{phrase}":', APP)

    def test_server_error_and_mining_labels_are_translated(self):
        required = ["Тайм-аут: сервер не ответил за 15 секунд. Проверьте подключение и повторите.", "Сетевая ошибка: ", "Ошибка сервера", "МАКС. УРОВЕНЬ", " Coins/ч", " ч. майнинга"]
        for phrase in required:
            self.assertIn(f'"{phrase}":', APP)

    def test_sponsor_admin_empty_and_delete_states_are_translated(self):
        required = ["УДАЛИТЬ ЗАДАНИЕ", "Игрок ID ", "Не удалось загрузить админ-панель: ", "Загружаем журнал…"]
        for phrase in required:
            self.assertIn(f'"{phrase}":', APP)
