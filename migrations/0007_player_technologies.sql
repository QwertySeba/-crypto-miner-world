CREATE TABLE IF NOT EXISTS player_technologies (
  telegram_id TEXT NOT NULL,
  technology_id TEXT NOT NULL CHECK (technology_id IN ('cooling','power','firmware')),
  level INTEGER NOT NULL DEFAULT 0 CHECK (level BETWEEN 0 AND 3),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY (telegram_id, technology_id),
  FOREIGN KEY (telegram_id) REFERENCES players(telegram_id)
);
CREATE INDEX IF NOT EXISTS idx_player_technologies_player
  ON player_technologies(telegram_id);
