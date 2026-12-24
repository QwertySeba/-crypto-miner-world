-- Track every successful Telegram Stars charge independently from its reusable invoice payload.
-- One invoice link can produce multiple successful_payment updates with distinct charge IDs.
CREATE TABLE IF NOT EXISTS star_payment_charges (
  charge_id TEXT PRIMARY KEY,
  payment_id INTEGER,
  payload TEXT NOT NULL,
  telegram_id TEXT NOT NULL,
  amount INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'XTR',
  status TEXT NOT NULL DEFAULT 'received'
    CHECK (status IN ('received','granted','refund_pending','refunded')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  paid_at TEXT,
  refund_attempts INTEGER NOT NULL DEFAULT 0,
  refund_locked_until INTEGER,
  refund_last_error TEXT,
  refunded_at TEXT,
  FOREIGN KEY (payment_id) REFERENCES star_payments(id)
);

CREATE INDEX IF NOT EXISTS idx_star_payment_charges_payment
  ON star_payment_charges(payment_id, status);

CREATE INDEX IF NOT EXISTS idx_star_payment_charges_payload
  ON star_payment_charges(payload, status);

-- Preserve the first charge already recorded by the legacy invoice-level ledger.
INSERT OR IGNORE INTO star_payment_charges (
  charge_id, payment_id, payload, telegram_id, amount, currency, status,
  created_at, paid_at, refund_attempts, refund_locked_until, refund_last_error, refunded_at
)
SELECT
  charge_id, id, payload, telegram_id, amount, currency,
  CASE
    WHEN status = 'paid' THEN 'granted'
    WHEN status = 'refunded' THEN 'refunded'
    WHEN status = 'refund_pending' THEN 'refund_pending'
    ELSE 'received'
  END,
  created_at, paid_at, refund_attempts, refund_locked_until, refund_last_error, refunded_at
FROM star_payments
WHERE charge_id IS NOT NULL AND charge_id <> '';
