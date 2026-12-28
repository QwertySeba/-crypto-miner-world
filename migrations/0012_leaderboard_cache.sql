-- Materialized leaderboard rows. Refreshed on a controlled schedule.
-- This table stores derived ranking output only; it does not replace player or event records.
CREATE TABLE IF NOT EXISTS leaderboard_cache (
  board_type TEXT NOT NULL,
  period_key TEXT NOT NULL,
  telegram_id TEXT NOT NULL,
  display_name TEXT NOT NULL,
  score REAL NOT NULL DEFAULT 0,
  rank INTEGER NOT NULL,
  secondary_count INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (board_type, period_key, telegram_id)
);
CREATE INDEX IF NOT EXISTS idx_leaderboard_cache_rank
ON leaderboard_cache(board_type, period_key, rank);
