-- Crypto Miner World: Progress Event Outbox
-- Additive migration only. Existing rows and historical event IDs are preserved.
-- Apply manually to the existing D1 database after a backup and schema preflight.
-- Do not run this file automatically during Worker deployment.

ALTER TABLE xp_events ADD COLUMN source_event_key TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS ux_xp_events_source
  ON xp_events(telegram_id, source_event_key)
  WHERE source_event_key IS NOT NULL;

ALTER TABLE season_xp_events ADD COLUMN source_event_key TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS ux_season_xp_events_source
  ON season_xp_events(telegram_id, source_event_key)
  WHERE source_event_key IS NOT NULL;

CREATE TABLE IF NOT EXISTS progress_event_outbox (
  outbox_id INTEGER PRIMARY KEY AUTOINCREMENT,
  telegram_id TEXT NOT NULL,
  event_key TEXT NOT NULL,
  event_type TEXT NOT NULL,
  occurred_at INTEGER NOT NULL,
  week_key TEXT,
  season_id TEXT,
  xp_amount INTEGER NOT NULL DEFAULT 0 CHECK (xp_amount >= 0),
  snapshot_event_type TEXT,
  snapshot_metric_value REAL NOT NULL DEFAULT 0,
  snapshot_metadata_json TEXT,
  referral_event_type TEXT,
  referral_metric_value REAL NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'processing', 'processed', 'failed')),
  attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  locked_until INTEGER,
  last_error TEXT,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  processed_at INTEGER,
  UNIQUE (telegram_id, event_key),
  FOREIGN KEY (telegram_id) REFERENCES players(telegram_id),
  FOREIGN KEY (season_id) REFERENCES seasons(season_id)
);

CREATE INDEX IF NOT EXISTS idx_progress_outbox_pending
  ON progress_event_outbox(status, locked_until, outbox_id);

CREATE INDEX IF NOT EXISTS idx_progress_outbox_player
  ON progress_event_outbox(telegram_id, occurred_at);
