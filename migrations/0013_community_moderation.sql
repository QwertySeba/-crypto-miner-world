CREATE TABLE IF NOT EXISTS community_moderation (
  chat_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  strikes INTEGER NOT NULL DEFAULT 0,
  last_violation_at INTEGER NOT NULL DEFAULT 0,
  last_message_hash TEXT,
  last_message_at INTEGER,
  repeat_count INTEGER NOT NULL DEFAULT 0,
  restricted_until INTEGER,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (chat_id, user_id)
);

CREATE TABLE IF NOT EXISTS community_moderation_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  chat_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  username TEXT NOT NULL DEFAULT '',
  violation_type TEXT NOT NULL,
  strike INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_community_moderation_log_created
  ON community_moderation_log(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_community_moderation_log_user
  ON community_moderation_log(chat_id, user_id, created_at DESC);
