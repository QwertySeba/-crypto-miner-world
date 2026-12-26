CREATE TABLE IF NOT EXISTS acquisition_clicks (
  click_id INTEGER PRIMARY KEY AUTOINCREMENT,
  source TEXT NOT NULL CHECK (source IN ('instagram_reels','instagram_bio','telegram_channel','ads','other')),
  clicked_at INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE INDEX IF NOT EXISTS idx_acquisition_clicks_source_time
  ON acquisition_clicks(source, clicked_at);

CREATE TABLE IF NOT EXISTS user_acquisitions (
  telegram_id TEXT PRIMARY KEY,
  source TEXT NOT NULL CHECK (source IN ('instagram_reels','instagram_bio','telegram_channel','ads','other','referral','direct')),
  registered_at INTEGER NOT NULL DEFAULT (unixepoch()),
  FOREIGN KEY (telegram_id) REFERENCES players(telegram_id)
);
CREATE INDEX IF NOT EXISTS idx_user_acquisitions_source_time
  ON user_acquisitions(source, registered_at);
