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
        self.assertIn("async function refundStarChargeOnce", worker)
        self.assertIn("stars_charge_refund_failed", worker)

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

    def _refund_db(self):
        db = sqlite3.connect(":memory:")
        db.execute("""CREATE TABLE star_payments (
            id INTEGER PRIMARY KEY, payload TEXT UNIQUE, telegram_id TEXT,
            amount INTEGER, currency TEXT, status TEXT, charge_id TEXT, paid_at TEXT
        )""")
        db.execute("""CREATE TABLE transactions (
            id INTEGER PRIMARY KEY, telegram_id TEXT, type TEXT, asset TEXT,
            amount INTEGER, reference TEXT
        )""")
        db.executescript((ROOT / "migrations" / "0003_star_refund_state.sql").read_text(encoding="utf-8"))
        db.execute("""INSERT INTO star_payments(payload,telegram_id,amount,currency,status)
                      VALUES('miner:sqlite-test','123',250,'XTR','pending')""")
        return db

    def test_sqlite_refund_claim_and_ledger_are_idempotent(self):
        db = self._refund_db()
        now, lease = 1000, 1090
        claim_sql = """UPDATE star_payments
            SET status='refund_pending',charge_id=?,refund_attempts=refund_attempts+1,
                refund_locked_until=?,refund_last_error=NULL
            WHERE payload=? AND telegram_id=?
              AND (status='pending' OR (status='refund_pending' AND COALESCE(refund_locked_until,0)<=?))"""
        claim = db.execute(claim_sql, ("charge-1", lease, "miner:sqlite-test", "123", now))
        self.assertEqual(claim.rowcount, 1)
        db.execute("""UPDATE star_payments SET status='refunded',refunded_at=CURRENT_TIMESTAMP,
                      refund_locked_until=NULL,refund_last_error=NULL
                      WHERE payload=? AND telegram_id=? AND status='refund_pending'
                        AND charge_id=? AND refund_locked_until=?""",
                   ("miner:sqlite-test", "123", "charge-1", lease))
        db.execute("""INSERT INTO transactions(telegram_id,type,asset,amount,reference)
                      SELECT ?, 'refund', 'stars', amount, ? FROM star_payments
                      WHERE payload=? AND telegram_id=? AND status='refunded'
                        AND refunded_at IS NOT NULL AND changes()>0""",
                   ("123", "miner:sqlite-test", "miner:sqlite-test", "123"))
        db.commit()
        self.assertEqual(db.execute("SELECT status,refund_attempts FROM star_payments").fetchone(), ("refunded", 1))
        self.assertEqual(db.execute("SELECT COUNT(*) FROM transactions WHERE type='refund'").fetchone()[0], 1)
        duplicate = db.execute(claim_sql, ("charge-1", lease + 90, "miner:sqlite-test", "123", now + 1))
        self.assertEqual(duplicate.rowcount, 0)
        self.assertEqual(db.execute("SELECT COUNT(*) FROM transactions WHERE type='refund'").fetchone()[0], 1)

    def test_sqlite_active_lease_blocks_duplicate_and_retry_is_claimable(self):
        db = self._refund_db()
        claim_sql = """UPDATE star_payments
            SET status='refund_pending',charge_id=?,refund_attempts=refund_attempts+1,
                refund_locked_until=?,refund_last_error=NULL
            WHERE payload=? AND telegram_id=?
              AND (status='pending' OR (status='refund_pending' AND COALESCE(refund_locked_until,0)<=?))"""
        first = db.execute(claim_sql, ("charge-2", 1090, "miner:sqlite-test", "123", 1000))
        self.assertEqual(first.rowcount, 1)
        concurrent = db.execute(claim_sql, ("charge-2", 1180, "miner:sqlite-test", "123", 1001))
        self.assertEqual(concurrent.rowcount, 0)
        db.execute("""UPDATE star_payments SET refund_locked_until=NULL,refund_last_error=?
                      WHERE payload=? AND telegram_id=? AND status='refund_pending'""",
                   ("temporary Telegram error", "miner:sqlite-test", "123"))
        retry = db.execute(claim_sql, ("charge-2", 1190, "miner:sqlite-test", "123", 1002))
        self.assertEqual(retry.rowcount, 1)
        self.assertEqual(db.execute("SELECT refund_attempts FROM star_payments").fetchone()[0], 2)



    def test_autoclaim_concurrent_invoices_grant_once_and_refund_competitor(self):
        worker = (ROOT / "worker.js").read_text(encoding="utf-8")
        self.assertIn("auto_claim=0 AND EXISTS(SELECT 1 FROM star_payments", worker)
        self.assertIn("async function refundStarChargeOnce", worker)
        self.assertIn("stars_charge_refund_failed", worker)
        self.assertIn('payload.startsWith("autoclaim:")', worker)

        db = sqlite3.connect(":memory:")
        db.execute("CREATE TABLE players(telegram_id TEXT PRIMARY KEY, auto_claim INTEGER NOT NULL DEFAULT 0)")
        db.execute("""CREATE TABLE star_payments(
            payload TEXT PRIMARY KEY, telegram_id TEXT, amount INTEGER,
            currency TEXT, status TEXT, charge_id TEXT, paid_at TEXT,
            refund_attempts INTEGER NOT NULL DEFAULT 0, refund_locked_until INTEGER,
            refund_last_error TEXT, refunded_at TEXT
        )""")
        db.execute("CREATE TABLE transactions(telegram_id TEXT, type TEXT, asset TEXT, amount INTEGER, reference TEXT)")
        db.execute("INSERT INTO players VALUES('123',0)")
        db.executemany(
            "INSERT INTO star_payments(payload,telegram_id,amount,currency,status) VALUES(?, '123', 250, 'XTR', 'pending')",
            [("autoclaim:first",), ("autoclaim:second",)]
        )
        activate_sql = """UPDATE players SET auto_claim=1
            WHERE telegram_id=? AND auto_claim=0 AND EXISTS(
                SELECT 1 FROM star_payments WHERE payload=? AND telegram_id=?
                AND status='pending' AND amount=250 AND currency='XTR')"""
        paid_sql = """UPDATE star_payments SET status='paid',charge_id=?,paid_at=CURRENT_TIMESTAMP
            WHERE payload=? AND telegram_id=? AND status='pending' AND changes()>0"""
        for payload, charge in (("autoclaim:first", "charge-first"), ("autoclaim:second", "charge-second")):
            activation = db.execute(activate_sql, ("123", payload, "123"))
            paid = db.execute(paid_sql, (charge, payload, "123"))
            if paid.rowcount:
                db.execute("INSERT INTO transactions VALUES('123','purchase','stars',-250,?)", (payload,))
            else:
                db.execute("""UPDATE star_payments SET status='refund_pending',charge_id=?,
                    refund_attempts=refund_attempts+1 WHERE payload=? AND telegram_id=? AND status='pending'""",
                    (charge, payload, "123"))
        self.assertEqual(db.execute("SELECT auto_claim FROM players").fetchone()[0], 1)
        self.assertEqual(db.execute("SELECT COUNT(*) FROM star_payments WHERE status='paid'").fetchone()[0], 1)
        self.assertEqual(db.execute("SELECT COUNT(*) FROM star_payments WHERE status='refund_pending'").fetchone()[0], 1)
        self.assertEqual(db.execute("SELECT COUNT(*) FROM transactions WHERE type='purchase'").fetchone()[0], 1)
    def test_multi_use_invoice_charge_ledger_grants_once_and_refunds_extra_charge(self):
        worker = (ROOT / "worker.js").read_text(encoding="utf-8")
        migration = (ROOT / "migrations" / "0004_star_payment_charges.sql").read_text(encoding="utf-8")
        self.assertIn("async function refundStarChargeOnce", worker)
        self.assertIn("INSERT OR IGNORE INTO star_payment_charges", worker)
        self.assertIn("star_payment_charges WHERE charge_id=?", worker)
        self.assertIn('Number(payment.auto_claim)===0', worker)
        self.assertIn("DEFAULT 'received'", migration)
        self.assertIn("FROM star_payments", migration)

        db = sqlite3.connect(":memory:")
        db.execute("""CREATE TABLE players(telegram_id TEXT PRIMARY KEY, auto_claim INTEGER NOT NULL DEFAULT 0)""")
        db.execute("""CREATE TABLE star_payments(
            id INTEGER PRIMARY KEY, telegram_id TEXT, payload TEXT, charge_id TEXT,
            amount INTEGER, currency TEXT, status TEXT, created_at TEXT, paid_at TEXT,
            refund_attempts INTEGER DEFAULT 0, refund_locked_until INTEGER,
            refund_last_error TEXT, refunded_at TEXT
        )""")
        db.execute("""CREATE TABLE transactions(
            id INTEGER PRIMARY KEY, telegram_id TEXT, type TEXT, asset TEXT,
            amount INTEGER, reference TEXT
        )""")
        db.execute("INSERT INTO players VALUES('123',0)")
        db.execute("""INSERT INTO star_payments(id,telegram_id,payload,amount,currency,status)
                      VALUES(1,'123','autoclaim:123:reusable',250,'XTR','pending')""")
        db.executescript(migration)

        db.execute("""INSERT OR IGNORE INTO star_payment_charges
            (payment_id,payload,telegram_id,charge_id,amount,currency,status)
            VALUES(1,'autoclaim:123:reusable','123','charge-first',250,'XTR','received')""")
        first = db.execute("""UPDATE players SET auto_claim=1 WHERE telegram_id='123' AND auto_claim=0
            AND EXISTS(SELECT 1 FROM star_payments WHERE id=1 AND status='pending')
            AND EXISTS(SELECT 1 FROM star_payment_charges WHERE charge_id='charge-first' AND status='received')""")
        granted = db.execute("""UPDATE star_payment_charges SET status='granted'
            WHERE charge_id='charge-first' AND status='received' AND changes()>0""")
        db.execute("""UPDATE star_payments SET status='paid',charge_id=COALESCE(charge_id,'charge-first')
            WHERE id=1 AND status='pending' AND EXISTS(
              SELECT 1 FROM star_payment_charges WHERE charge_id='charge-first' AND status='granted')""")
        db.execute("""INSERT INTO transactions(telegram_id,type,asset,amount,reference)
            SELECT '123','purchase','stars',-250,'stars-purchase:charge-first'
            WHERE EXISTS(SELECT 1 FROM star_payment_charges WHERE charge_id='charge-first' AND status='granted')""")
        self.assertEqual(first.rowcount, 1)
        self.assertEqual(granted.rowcount, 1)

        db.execute("""INSERT OR IGNORE INTO star_payment_charges
            (payment_id,payload,telegram_id,charge_id,amount,currency,status)
            VALUES(1,'autoclaim:123:reusable','123','charge-second',250,'XTR','received')""")
        second = db.execute("""UPDATE players SET auto_claim=1 WHERE telegram_id='123' AND auto_claim=0
            AND EXISTS(SELECT 1 FROM star_payments WHERE id=1 AND status='pending')
            AND EXISTS(SELECT 1 FROM star_payment_charges WHERE charge_id='charge-second' AND status='received')""")
        db.execute("""UPDATE star_payment_charges SET status='refund_pending'
            WHERE charge_id='charge-second' AND status='received' AND changes()=0""")
        db.execute("""UPDATE star_payment_charges SET status='refunded',refunded_at=CURRENT_TIMESTAMP
            WHERE charge_id='charge-second' AND status='refund_pending'""")
        db.execute("""INSERT INTO transactions(telegram_id,type,asset,amount,reference)
            SELECT '123','refund','stars',250,'stars-refund:charge-second'
            WHERE EXISTS(SELECT 1 FROM star_payment_charges WHERE charge_id='charge-second' AND status='refunded')""")
        db.commit()

        self.assertEqual(second.rowcount, 0)
        self.assertEqual(db.execute("SELECT auto_claim FROM players WHERE telegram_id='123'").fetchone()[0], 1)
        self.assertEqual(db.execute("SELECT status FROM star_payments WHERE id=1").fetchone()[0], "paid")
        self.assertEqual(db.execute("SELECT status FROM star_payment_charges WHERE charge_id='charge-first'").fetchone()[0], "granted")
        self.assertEqual(db.execute("SELECT status FROM star_payment_charges WHERE charge_id='charge-second'").fetchone()[0], "refunded")
        self.assertEqual(db.execute("SELECT COUNT(*) FROM transactions WHERE type='purchase'").fetchone()[0], 1)
        self.assertEqual(db.execute("SELECT COUNT(*) FROM transactions WHERE type='refund'").fetchone()[0], 1)



    def test_scheduled_stars_refunds_and_invoice_creation_order(self):
        worker = (ROOT / "worker.js").read_text(encoding="utf-8")
        self.assertIn("async function drainStarPaymentRefunds", worker)
        self.assertIn("await drainStarPaymentRefunds(env,10)", worker)
        self.assertIn("status='refund_pending'", worker)

        auto_start = worker.index('if(url.pathname==="/api/auto-claim/invoice"')
        auto_invoice = worker.index('createInvoiceLink', auto_start)
        auto_insert = worker.index('INSERT INTO star_payments', auto_start)
        self.assertGreater(auto_insert, auto_invoice)

        miner_start = worker.index('if(url.pathname==="/api/miner/invoice"')
        miner_invoice = worker.index('createInvoiceLink', miner_start)
        miner_insert = worker.index('INSERT INTO star_payments', miner_start)
        self.assertGreater(miner_insert, miner_invoice)


    def test_stars_purchases_require_terms_acceptance_and_support_commands_exist(self):
        worker = (ROOT / "worker.js").read_text(encoding="utf-8")
        app = (ROOT / "public" / "app.js").read_text(encoding="utf-8")
        migration = (ROOT / "migrations" / "0005_stars_purchase_terms.sql").read_text(encoding="utf-8")
        self.assertIn('const PAYMENT_TERMS_VERSION="2026-12-24-v1"', worker)
        self.assertIn("payment.terms_version===PAYMENT_TERMS_VERSION", worker)
        self.assertIn("!!payment.terms_accepted_at", worker)
        self.assertIn('command==="/terms"', worker)
        self.assertIn('command==="/paysupport"', worker)
        self.assertIn("SPONSOR_ADMIN_IDS", worker)
        self.assertIn("openTermsConsent()", app)
        self.assertIn("terms_version:TERMS_VERSION", app)
        self.assertIn("ADD COLUMN terms_version TEXT", migration)
        self.assertIn("ADD COLUMN terms_accepted_at TEXT", migration)

        db = sqlite3.connect(":memory:")
        db.execute("""CREATE TABLE star_payments(
            id INTEGER PRIMARY KEY, telegram_id TEXT, payload TEXT UNIQUE,
            charge_id TEXT, amount INTEGER, currency TEXT, status TEXT,
            created_at TEXT, paid_at TEXT, refund_attempts INTEGER DEFAULT 0,
            refund_locked_until INTEGER, refund_last_error TEXT, refunded_at TEXT
        )""")
        db.execute("""INSERT INTO star_payments(id,telegram_id,payload,amount,currency,status)
                      VALUES(1,'123','old-pending',250,'XTR','pending')""")
        db.executescript(migration)
        cols = {row[1] for row in db.execute("PRAGMA table_info(star_payments)")}
        self.assertIn("terms_version", cols)
        self.assertIn("terms_accepted_at", cols)
        self.assertEqual(db.execute("SELECT terms_version,terms_accepted_at FROM star_payments WHERE id=1").fetchone(), (None, None))

if __name__ == "__main__":
    unittest.main()


    def test_multi_use_invoice_charge_ledger_grants_once_and_refunds_extra_charge(self):
        worker = (ROOT / "worker.js").read_text(encoding="utf-8")
        migration = (ROOT / "migrations" / "0004_star_payment_charges.sql").read_text(encoding="utf-8")
        self.assertIn("async function refundStarChargeOnce", worker)
        self.assertIn("INSERT OR IGNORE INTO star_payment_charges", worker)
        self.assertIn("star_payment_charges WHERE charge_id=?", worker)
        self.assertIn('Number(payment.auto_claim)===0', worker)
        self.assertIn("status='received'", migration)
        self.assertIn("FROM star_payments", migration)

        db = sqlite3.connect(":memory:")
        db.execute("""CREATE TABLE players(telegram_id TEXT PRIMARY KEY, auto_claim INTEGER NOT NULL DEFAULT 0)""")
        db.execute("""CREATE TABLE star_payments(
            id INTEGER PRIMARY KEY, telegram_id TEXT, payload TEXT, charge_id TEXT,
            amount INTEGER, currency TEXT, status TEXT, created_at TEXT, paid_at TEXT,
            refund_attempts INTEGER DEFAULT 0, refund_locked_until INTEGER,
            refund_last_error TEXT, refunded_at TEXT
        )""")
        db.execute("""CREATE TABLE transactions(
            id INTEGER PRIMARY KEY, telegram_id TEXT, type TEXT, asset TEXT,
            amount INTEGER, reference TEXT
        )""")
        db.execute("INSERT INTO players VALUES('123',0)")
        db.execute("""INSERT INTO star_payments(id,telegram_id,payload,amount,currency,status)
                      VALUES(1,'123','autoclaim:123:reusable',250,'XTR','pending')""")
        db.executescript(migration)

        db.execute("""INSERT OR IGNORE INTO star_payment_charges
            (payment_id,payload,telegram_id,charge_id,amount,currency,status)
            VALUES(1,'autoclaim:123:reusable','123','charge-first',250,'XTR','received')""")
        first = db.execute("""UPDATE players SET auto_claim=1 WHERE telegram_id='123' AND auto_claim=0
            AND EXISTS(SELECT 1 FROM star_payments WHERE id=1 AND status='pending')
            AND EXISTS(SELECT 1 FROM star_payment_charges WHERE charge_id='charge-first' AND status='received')""")
        granted = db.execute("""UPDATE star_payment_charges SET status='granted'
            WHERE charge_id='charge-first' AND status='received' AND changes()>0""")
        db.execute("""UPDATE star_payments SET status='paid',charge_id=COALESCE(charge_id,'charge-first')
            WHERE id=1 AND status='pending' AND EXISTS(
              SELECT 1 FROM star_payment_charges WHERE charge_id='charge-first' AND status='granted')""")
        db.execute("""INSERT INTO transactions(telegram_id,type,asset,amount,reference)
            SELECT '123','purchase','stars',-250,'stars-purchase:charge-first'
            WHERE EXISTS(SELECT 1 FROM star_payment_charges WHERE charge_id='charge-first' AND status='granted')""")
        self.assertEqual(first.rowcount, 1)
        self.assertEqual(granted.rowcount, 1)

        db.execute("""INSERT OR IGNORE INTO star_payment_charges
            (payment_id,payload,telegram_id,charge_id,amount,currency,status)
            VALUES(1,'autoclaim:123:reusable','123','charge-second',250,'XTR','received')""")
        second = db.execute("""UPDATE players SET auto_claim=1 WHERE telegram_id='123' AND auto_claim=0
            AND EXISTS(SELECT 1 FROM star_payments WHERE id=1 AND status='pending')
            AND EXISTS(SELECT 1 FROM star_payment_charges WHERE charge_id='charge-second' AND status='received')""")
        db.execute("""UPDATE star_payment_charges SET status='refund_pending'
            WHERE charge_id='charge-second' AND status='received' AND changes()=0""")
        db.execute("""UPDATE star_payment_charges SET status='refunded',refunded_at=CURRENT_TIMESTAMP
            WHERE charge_id='charge-second' AND status='refund_pending'""")
        db.execute("""INSERT INTO transactions(telegram_id,type,asset,amount,reference)
            SELECT '123','refund','stars',250,'stars-refund:charge-second'
            WHERE EXISTS(SELECT 1 FROM star_payment_charges WHERE charge_id='charge-second' AND status='refunded')""")
        db.commit()

        self.assertEqual(second.rowcount, 0)
        self.assertEqual(db.execute("SELECT auto_claim FROM players WHERE telegram_id='123'").fetchone()[0], 1)
        self.assertEqual(db.execute("SELECT status FROM star_payments WHERE id=1").fetchone()[0], "paid")
        self.assertEqual(db.execute("SELECT status FROM star_payment_charges WHERE charge_id='charge-first'").fetchone()[0], "granted")
        self.assertEqual(db.execute("SELECT status FROM star_payment_charges WHERE charge_id='charge-second'").fetchone()[0], "refunded")
        self.assertEqual(db.execute("SELECT COUNT(*) FROM transactions WHERE type='purchase'").fetchone()[0], 1)
        self.assertEqual(db.execute("SELECT COUNT(*) FROM transactions WHERE type='refund'").fetchone()[0], 1)
