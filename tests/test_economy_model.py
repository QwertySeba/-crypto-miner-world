import math
import pathlib
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]
WORKER = (ROOT / "worker.js").read_text()
APP = (ROOT / "public" / "app.js").read_text()
MIGRATION = (ROOT / "migrations" / "0002_economy_test.sql").read_text()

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


if __name__ == "__main__":
    unittest.main()
