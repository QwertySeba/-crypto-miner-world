-- Isolated, backward-compatible refund retry state for Telegram Stars payments.
ALTER TABLE star_payments ADD COLUMN refund_attempts INTEGER NOT NULL DEFAULT 0;
ALTER TABLE star_payments ADD COLUMN refund_locked_until INTEGER;
ALTER TABLE star_payments ADD COLUMN refund_last_error TEXT;
ALTER TABLE star_payments ADD COLUMN refunded_at TEXT;
CREATE INDEX IF NOT EXISTS idx_star_payments_refund_pending
  ON star_payments(status, refund_locked_until)
  WHERE status = 'refund_pending';
