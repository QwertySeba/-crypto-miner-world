import pathlib
import sqlite3
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]

class StarsRefundReleaseTests(unittest.TestCase):
    def test_worker_contains_leased_retry_and_already_refunded_reconciliation(self):
        worker = (ROOT / "worker.js").read_text(encoding="utf-8")
        self.assertIn("async function refundStarPaymentOnce", worker)
        self.assertIn("status='refund_pending'", worker)
        self.assertIn("refund_locked_until", worker)
        self.assertIn("CHARGE_ALREADY_REFUNDED", worker)
        self.assertIn("miner_stars_refund_retry_failed", worker)

    def test_migration_is_additive_and_preserves_existing_payment_rows(self):
        migration = (ROOT / "migrations" / "0003_star_refund_state.sql").read_text(encoding="utf-8")
        db = sqlite3.connect(":memory:")
        db.execute("""CREATE TABLE star_payments (
            id INTEGER PRIMARY KEY, payload TEXT UNIQUE, telegram_id TEXT,
            amount INTEGER, currency TEXT, status TEXT, charge_id TEXT, paid_at TEXT
        )""")
        db.execute("INSERT INTO star_payments(payload,telegram_id,amount,currency,status) VALUES('miner:sample','123',50,'XTR','pending')")
        db.executescript(migration)
        row = db.execute("SELECT payload,telegram_id,amount,currency,status,refund_attempts,refund_locked_until,refund_last_error,refunded_at FROM star_payments").fetchone()
        self.assertEqual(row, ("miner:sample","123",50,"XTR","pending",0,None,None,None))
        columns = {r[1] for r in db.execute("PRAGMA table_info(star_payments)")}
        self.assertTrue({"refund_attempts","refund_locked_until","refund_last_error","refunded_at"} <= columns)
        index = db.execute("SELECT name FROM sqlite_master WHERE type='index' AND name='idx_star_payments_refund_pending'").fetchone()
        self.assertIsNotNone(index)


    def test_income_display_uses_existing_production_economy(self):
        worker = (ROOT / "worker.js").read_text(encoding="utf-8")
        app = (ROOT / "public" / "app.js").read_text(encoding="utf-8")
        html = (ROOT / "public" / "index.html").read_text(encoding="utf-8")
        self.assertIn("incomePerHour", worker)
        self.assertIn("purchaseIncomePerHour", worker)
        self.assertIn("purchasePaybackHours", worker)
        self.assertIn("saleRefund:Math.floor(price*0.25)", worker)
        self.assertIn("Number(x.upgrade_level||0)*1.5", worker)
        self.assertIn("2:1.10,3:1.25,4:1.45,5:1.70", worker)
        self.assertIn("Доход за час:", app)
        self.assertIn("Окупаемость:", app)
        self.assertIn('id="inventoryRate"', html)
        self.assertIn('id="inventoryCycleIncome"', html)
        self.assertNotIn("farm income +12%", app)
        self.assertNotIn("farm income +28%", app)
        self.assertNotIn("farm income +48%", app)
        self.assertNotIn("farm income +75%", app)

if __name__ == "__main__":
    unittest.main()
