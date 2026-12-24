-- Record explicit user acceptance of the purchase terms on every Stars invoice.
ALTER TABLE star_payments ADD COLUMN terms_version TEXT;
ALTER TABLE star_payments ADD COLUMN terms_accepted_at TEXT;

CREATE INDEX IF NOT EXISTS idx_star_payments_terms_pending
  ON star_payments(status, terms_version, terms_accepted_at);
