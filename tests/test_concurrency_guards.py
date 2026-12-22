import pathlib
import sqlite3
import tempfile
import threading
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]
WORKER = (ROOT / "worker.js").read_text(encoding="utf-8")
REFUND_MIGRATION = (ROOT / "migrations" / "0004_star_refund_state.sql").read_text(encoding="utf-8")

class ConcurrencyGuardTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.NamedTemporaryFile(suffix=".sqlite", delete=False)
        self.tmp.close()
        self.db_path = self.tmp.name
        con = sqlite3.connect(self.db_path)
        con.executescript("""
          CREATE TABLE players(telegram_id TEXT PRIMARY KEY, coins INTEGER NOT NULL, xp INTEGER NOT NULL DEFAULT 0, purchase_nonce TEXT);
          CREATE TABLE miners(id TEXT PRIMARY KEY, price INTEGER NOT NULL, max_per_player INTEGER NOT NULL);
          CREATE TABLE inventory(telegram_id TEXT NOT NULL, miner_id TEXT NOT NULL, quantity INTEGER NOT NULL, PRIMARY KEY(telegram_id,miner_id));
          CREATE TABLE purchase_idempotency(telegram_id TEXT NOT NULL,idempotency_key TEXT NOT NULL,miner_id TEXT NOT NULL,created_at INTEGER DEFAULT (unixepoch()),completed_at INTEGER,PRIMARY KEY(telegram_id,idempotency_key));
          CREATE TABLE miner_instances(instance_id INTEGER PRIMARY KEY AUTOINCREMENT,telegram_id TEXT,miner_id TEXT,upgrade_level INTEGER);
          CREATE TABLE transactions(id INTEGER PRIMARY KEY AUTOINCREMENT,telegram_id TEXT,type TEXT,asset TEXT,amount INTEGER,reference TEXT);
          CREATE TABLE sponsor_tasks(task_id TEXT PRIMARY KEY,status TEXT,deleted_at INTEGER,starts_at INTEGER,ends_at INTEGER,max_claims INTEGER,reward_coins INTEGER,reward_xp INTEGER);
          CREATE TABLE sponsor_task_claims(task_id TEXT,telegram_id TEXT,status TEXT,reward_coins INTEGER,reward_xp INTEGER,UNIQUE(task_id,telegram_id));
          CREATE TABLE star_payments(id INTEGER PRIMARY KEY,telegram_id TEXT NOT NULL,payload TEXT NOT NULL,charge_id TEXT,amount INTEGER NOT NULL,currency TEXT NOT NULL DEFAULT 'XTR',status TEXT NOT NULL DEFAULT 'pending',created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,paid_at TEXT);
        """);
        con.executescript(REFUND_MIGRATION);
        con.executescript("""
          INSERT INTO star_payments(telegram_id,payload,amount) VALUES('u1','miner:m1:u1:nonce',50);
        """);
        con.executescript("""
          INSERT INTO players(telegram_id,coins,xp) VALUES('u1',1000,0);
        """);
        con.executescript("""
          INSERT INTO miners(id,price,max_per_player) VALUES('m1',100,10);
        """);
        con.executescript("""
          INSERT INTO inventory(telegram_id,miner_id,quantity) VALUES('u1','m1',0);
        """);
        con.executescript("""
          INSERT INTO sponsor_tasks(task_id,status,max_claims,reward_coins,reward_xp) VALUES('t1','active',1,10,1);
        """);
        con.commit()
        con.close()

    def tearDown(self):
        pathlib.Path(self.db_path).unlink(missing_ok=True)

    def connect(self):
        return sqlite3.connect(self.db_path, timeout=10)

    def purchase(self, key):
        con = self.connect()
        try:
            con.execute("BEGIN IMMEDIATE")
            con.execute("""INSERT OR IGNORE INTO purchase_idempotency(telegram_id,idempotency_key,miner_id)
              SELECT 'u1',?,'m1' WHERE EXISTS(SELECT 1 FROM players WHERE telegram_id='u1' AND coins>=100
              AND (SELECT COALESCE(SUM(quantity),0) FROM inventory WHERE telegram_id='u1')<10
              AND (SELECT quantity FROM inventory WHERE telegram_id='u1' AND miner_id='m1')<10)""", (key,))
            if con.execute("SELECT changes()").fetchone()[0] == 0:
                row = con.execute("SELECT completed_at FROM purchase_idempotency WHERE telegram_id='u1' AND idempotency_key=?", (key,)).fetchone()
                con.rollback()
                return "replay" if row and row[0] is not None else "rejected"
            con.execute("""UPDATE players SET coins=coins-100,purchase_nonce=?
              WHERE telegram_id='u1' AND coins>=100 AND changes()>0""", (key,))
            con.execute("""UPDATE inventory SET quantity=quantity+1 WHERE telegram_id='u1' AND miner_id='m1'
              AND EXISTS(SELECT 1 FROM players WHERE telegram_id='u1' AND purchase_nonce=?) AND changes()>0""", (key,))
            con.execute("""INSERT INTO miner_instances(telegram_id,miner_id,upgrade_level)
              SELECT 'u1','m1',0 WHERE changes()>0""")
            con.execute("""INSERT INTO transactions(telegram_id,type,asset,amount,reference)
              SELECT 'u1','purchase','coins',-100,'m1' WHERE changes()>0""")
            con.execute("UPDATE players SET xp=xp+30 WHERE telegram_id='u1' AND changes()>0")
            con.execute("""UPDATE purchase_idempotency SET completed_at=unixepoch()
              WHERE telegram_id='u1' AND idempotency_key=? AND changes()>0""", (key,))
            con.commit()
            return "created"
        finally:
            con.close()

    def claim_sponsor(self, telegram_id):
        con = self.connect()
        try:
            con.execute("BEGIN IMMEDIATE")
            con.execute("""INSERT OR IGNORE INTO sponsor_task_claims(task_id,telegram_id,status,reward_coins,reward_xp)
              SELECT 't1',?,'approved',10,1 WHERE EXISTS(SELECT 1 FROM sponsor_tasks t WHERE t.task_id='t1'
              AND t.status='active' AND t.max_claims IS NOT NULL
              AND (SELECT COUNT(*) FROM sponsor_task_claims c WHERE c.task_id=t.task_id
              AND c.status IN ('pending','approved'))<t.max_claims)""", (telegram_id,))
            changed = con.execute("SELECT changes()").fetchone()[0]
            con.commit()
            return changed
        finally:
            con.close()

    def test_worker_contains_atomic_star_duplicate_guard(self):
        self.assertIn('latestPayment?.status==="paid"&&String(latestPayment.charge_id||"")===String(charge)', WORKER)

    def test_worker_uses_leased_star_refund_state_and_reconciles_already_refunded(self):
        self.assertIn("async function refundStarPaymentOnce", WORKER)
        self.assertIn("status='refund_pending'", WORKER)
        self.assertIn("refund_locked_until", WORKER)
        self.assertIn("CHARGE_ALREADY_REFUNDED", WORKER)
        self.assertIn("refund_attempts", REFUND_MIGRATION)

    def test_parallel_refund_webhooks_can_claim_only_one_refund_lease(self):
        barrier = threading.Barrier(2)
        results = []
        def claim(now):
            con = self.connect()
            try:
                con.execute("BEGIN IMMEDIATE")
                cur = con.execute("""UPDATE star_payments
                  SET status='refund_pending',refund_attempts=refund_attempts+1,refund_locked_until=?
                  WHERE payload='miner:m1:u1:nonce' AND
                  (status='pending' OR (status='refund_pending' AND COALESCE(refund_locked_until,0)<=?))""",
                  (now + 90, now))
                con.commit()
                return cur.rowcount
            finally:
                con.close()
        def run():
            barrier.wait()
            results.append(claim(1000))
        threads = [threading.Thread(target=run) for _ in range(2)]
        for thread in threads: thread.start()
        for thread in threads: thread.join()
        self.assertEqual(sorted(results), [0, 1])
        con = self.connect()
        row = con.execute("SELECT status,refund_attempts,refund_locked_until FROM star_payments WHERE payload='miner:m1:u1:nonce'").fetchone()
        con.close()
        self.assertEqual(row, ("refund_pending", 1, 1090))

        # A retry may acquire the lease after the prior worker has expired.
        con = self.connect()
        con.execute("UPDATE star_payments SET refund_locked_until=1099 WHERE payload='miner:m1:u1:nonce'")
        con.commit()
        con.close()
        self.assertEqual(claim(1100), 1)

    def test_worker_requires_purchase_idempotency_key(self):
        self.assertIn('body.idempotency_key', WORKER)
        self.assertIn('purchase_idempotency', WORKER)
        self.assertIn('cmw:buy-idempotency:', (ROOT / "public/app.js").read_text(encoding="utf-8"))

    def test_parallel_retries_with_same_purchase_key_charge_once(self):
        barrier = threading.Barrier(2)
        results = []
        def run():
            barrier.wait()
            results.append(self.purchase("request-12345678"))
        threads = [threading.Thread(target=run) for _ in range(2)]
        for t in threads: t.start()
        for t in threads: t.join()
        con = self.connect()
        self.assertEqual(con.execute("SELECT coins FROM players WHERE telegram_id='u1'").fetchone()[0], 900)
        self.assertEqual(con.execute("SELECT quantity FROM inventory WHERE telegram_id='u1' AND miner_id='m1'").fetchone()[0], 1)
        self.assertEqual(con.execute("SELECT COUNT(*) FROM miner_instances").fetchone()[0], 1)
        self.assertEqual(con.execute("SELECT COUNT(*) FROM transactions").fetchone()[0], 1)
        self.assertEqual(sorted(results), ["created", "replay"])
        con.close()

    def test_parallel_sponsor_claims_respect_single_participant_limit(self):
        barrier = threading.Barrier(2)
        results = []
        def run(uid):
            barrier.wait()
            results.append(self.claim_sponsor(uid))
        threads = [threading.Thread(target=run, args=(f"user-{i}",)) for i in range(2)]
        for t in threads: t.start()
        for t in threads: t.join()
        con = self.connect()
        self.assertEqual(sum(results), 1)
        self.assertEqual(con.execute("SELECT COUNT(*) FROM sponsor_task_claims WHERE task_id='t1'").fetchone()[0], 1)
        con.close()


    def test_parallel_duplicate_stars_webhooks_grant_once(self):
        barrier = threading.Barrier(2)
        results = []
        def deliver():
            con = self.connect()
            try:
                barrier.wait()
                con.execute("BEGIN IMMEDIATE")
                con.execute("""UPDATE inventory SET quantity=quantity+1
                  WHERE telegram_id='u1' AND miner_id='m1' AND quantity<10
                  AND (SELECT COALESCE(SUM(quantity),0) FROM inventory WHERE telegram_id='u1')<10
                  AND EXISTS(SELECT 1 FROM star_payments WHERE payload='miner:m1:u1:nonce'
                    AND telegram_id='u1' AND status='pending' AND amount=50 AND currency='XTR')""")
                if con.execute("SELECT changes()").fetchone()[0] == 0:
                    row = con.execute("SELECT status,charge_id FROM star_payments WHERE payload='miner:m1:u1:nonce'").fetchone()
                    con.rollback()
                    results.append("duplicate" if row == ("paid", "charge-1") else "not-granted")
                    return
                con.execute("""INSERT INTO miner_instances(telegram_id,miner_id,upgrade_level)
                  SELECT 'u1','m1',0 WHERE changes()>0""")
                con.execute("""UPDATE star_payments SET status='paid',charge_id='charge-1',paid_at=CURRENT_TIMESTAMP
                  WHERE payload='miner:m1:u1:nonce' AND telegram_id='u1' AND status='pending'
                  AND changes()>0 AND EXISTS(SELECT 1 FROM miner_instances WHERE telegram_id='u1' AND miner_id='m1')""")
                con.execute("""INSERT INTO transactions(telegram_id,type,asset,amount,reference)
                  SELECT 'u1','purchase','stars',-50,'m1' WHERE changes()>0""")
                con.commit()
                results.append("granted")
            finally:
                con.close()
        threads = [threading.Thread(target=deliver) for _ in range(2)]
        for t in threads: t.start()
        for t in threads: t.join()
        con = self.connect()
        self.assertEqual(sorted(results), ["duplicate", "granted"])
        self.assertEqual(con.execute("SELECT status,charge_id FROM star_payments WHERE payload='miner:m1:u1:nonce'").fetchone(), ("paid", "charge-1"))
        self.assertEqual(con.execute("SELECT quantity FROM inventory WHERE telegram_id='u1' AND miner_id='m1'").fetchone()[0], 1)
        self.assertEqual(con.execute("SELECT COUNT(*) FROM miner_instances").fetchone()[0], 1)
        self.assertEqual(con.execute("SELECT COUNT(*) FROM transactions").fetchone()[0], 1)
        con.close()

    def test_parallel_stars_purchases_cannot_both_take_last_slot(self):
        con = self.connect()
        con.execute("INSERT INTO miners(id,price,max_per_player) VALUES('m2',100,10)")
        con.execute("UPDATE inventory SET quantity=9 WHERE telegram_id='u1' AND miner_id='m1'")
        con.execute("INSERT INTO inventory(telegram_id,miner_id,quantity) VALUES('u1','m2',0)")
        con.execute("INSERT INTO star_payments(telegram_id,payload,amount) VALUES('u1','miner:m1:u1:p1',50),('u1','miner:m2:u1:p2',50)")
        con.commit()
        con.close()
        barrier = threading.Barrier(2)
        results = []
        def buy(miner_id, payload):
            con = self.connect()
            try:
                barrier.wait()
                con.execute("BEGIN IMMEDIATE")
                con.execute("""UPDATE inventory SET quantity=quantity+1
                  WHERE telegram_id='u1' AND miner_id=? AND quantity<10
                  AND (SELECT COALESCE(SUM(quantity),0) FROM inventory WHERE telegram_id='u1')<10
                  AND EXISTS(SELECT 1 FROM star_payments WHERE payload=? AND telegram_id='u1'
                    AND status='pending' AND amount=50 AND currency='XTR')""", (miner_id, payload))
                changed = con.execute("SELECT changes()").fetchone()[0]
                if changed:
                    con.execute("INSERT INTO miner_instances(telegram_id,miner_id,upgrade_level) SELECT 'u1',?,0 WHERE changes()>0", (miner_id,))
                    con.execute("UPDATE star_payments SET status='paid',charge_id=? WHERE payload=? AND status='pending' AND changes()>0", ("charge-"+miner_id,payload))
                    results.append("granted")
                else:
                    # The webhook path must refund a valid charge when the slot was consumed concurrently.
                    con.execute("UPDATE star_payments SET status='refunded',charge_id=? WHERE payload=? AND status='pending'", ("charge-"+miner_id,payload))
                    results.append("refunded")
                con.commit()
            finally:
                con.close()
        threads = [threading.Thread(target=buy,args=("m1","miner:m1:u1:p1")),threading.Thread(target=buy,args=("m2","miner:m2:u1:p2"))]
        for t in threads: t.start()
        for t in threads: t.join()
        con = self.connect()
        self.assertEqual(sorted(results), ["granted", "refunded"])
        self.assertEqual(con.execute("SELECT COALESCE(SUM(quantity),0) FROM inventory WHERE telegram_id='u1'").fetchone()[0], 10)
        self.assertEqual(con.execute("SELECT COUNT(*) FROM miner_instances").fetchone()[0], 1)
        self.assertEqual(con.execute("SELECT COUNT(*) FROM star_payments WHERE status='paid'").fetchone()[0], 1)
        self.assertEqual(con.execute("SELECT COUNT(*) FROM star_payments WHERE status='refunded'").fetchone()[0], 1)
        con.close()

    def test_failed_refund_releases_lease_and_retry_can_finish_once(self):
        con = self.connect()
        now = 2000
        con.execute("""UPDATE star_payments SET status='refund_pending',refund_attempts=refund_attempts+1,
          refund_locked_until=? WHERE payload='miner:m1:u1:nonce' AND status='pending'""", (now+90,))
        con.commit()
        con.close()
        # Simulate Telegram refund API failure: keep the payment retryable and persist the diagnostic.
        con = self.connect()
        con.execute("""UPDATE star_payments SET refund_locked_until=NULL,refund_last_error='temporary Telegram API failure'
          WHERE payload='miner:m1:u1:nonce' AND status='refund_pending' AND refund_locked_until=?""", (now+90,))
        con.commit()
        con.close()
        con = self.connect()
        row = con.execute("SELECT status,refund_attempts,refund_locked_until,refund_last_error FROM star_payments WHERE payload='miner:m1:u1:nonce'").fetchone()
        self.assertEqual(row, ("refund_pending", 1, None, "temporary Telegram API failure"))
        # Retry acquires a fresh lease and completes; repeated delivery sees the terminal state.
        con.execute("""UPDATE star_payments SET refund_attempts=refund_attempts+1,refund_locked_until=?
          WHERE payload='miner:m1:u1:nonce' AND status='refund_pending' AND COALESCE(refund_locked_until,0)<=?""", (now+190, now+100))
        self.assertEqual(con.execute("SELECT changes()").fetchone()[0], 1)
        con.execute("""UPDATE star_payments SET status='refunded',refunded_at=CURRENT_TIMESTAMP,
          refund_locked_until=NULL,refund_last_error=NULL
          WHERE payload='miner:m1:u1:nonce' AND status='refund_pending' AND refund_locked_until=?""", (now+190,))
        con.execute("""INSERT INTO transactions(telegram_id,type,asset,amount,reference)
          SELECT 'u1','refund','stars',amount,'miner:m1:u1:nonce' FROM star_payments
          WHERE payload='miner:m1:u1:nonce' AND status='refunded' AND refunded_at IS NOT NULL""")
        con.commit()
        self.assertEqual(con.execute("SELECT status,refund_attempts FROM star_payments WHERE payload='miner:m1:u1:nonce'").fetchone(), ("refunded", 2))
        self.assertEqual(con.execute("SELECT COUNT(*) FROM transactions WHERE type='refund' AND reference='miner:m1:u1:nonce'").fetchone()[0], 1)
        con.close()

if __name__ == "__main__":
    unittest.main()
