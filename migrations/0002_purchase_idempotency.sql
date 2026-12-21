-- Idempotency protection for Coins miner purchases.
-- A key is generated once per purchase intent in the Mini App and reused after timeouts.
CREATE TABLE IF NOT EXISTS purchase_idempotency (
  telegram_id TEXT NOT NULL,
  idempotency_key TEXT NOT NULL,
  miner_id TEXT NOT NULL,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  completed_at INTEGER,
  PRIMARY KEY (telegram_id, idempotency_key),
  FOREIGN KEY (telegram_id) REFERENCES players(telegram_id)
);
CREATE INDEX IF NOT EXISTS idx_purchase_idempotency_created
  ON purchase_idempotency(created_at);
