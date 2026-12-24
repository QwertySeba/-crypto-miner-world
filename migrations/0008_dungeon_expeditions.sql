CREATE TABLE IF NOT EXISTS dungeon_player_state (
  telegram_id TEXT PRIMARY KEY,
  keys_available INTEGER NOT NULL DEFAULT 1 CHECK (keys_available BETWEEN 0 AND 2),
  keys_updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
  best_floor INTEGER NOT NULL DEFAULT 0 CHECK (best_floor BETWEEN 0 AND 15),
  completed_runs INTEGER NOT NULL DEFAULT 0 CHECK (completed_runs >= 0),
  total_floors INTEGER NOT NULL DEFAULT 0 CHECK (total_floors >= 0),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
  FOREIGN KEY (telegram_id) REFERENCES players(telegram_id)
);
CREATE TABLE IF NOT EXISTS dungeon_runs (
  run_id TEXT PRIMARY KEY,
  telegram_id TEXT NOT NULL,
  dungeon_id TEXT NOT NULL DEFAULT 'abandoned_mine' CHECK (dungeon_id = 'abandoned_mine'),
  difficulty TEXT NOT NULL CHECK (difficulty IN ('scout', 'expedition', 'deep')),
  current_floor INTEGER NOT NULL DEFAULT 1 CHECK (current_floor BETWEEN 1 AND 15),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'abandoned')),
  state_json TEXT NOT NULL DEFAULT '{}',
  coin_reward INTEGER NOT NULL DEFAULT 0 CHECK (coin_reward >= 0),
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
  completed_at INTEGER,
  FOREIGN KEY (telegram_id) REFERENCES players(telegram_id)
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_dungeon_one_active_run
  ON dungeon_runs(telegram_id) WHERE status = 'active';
CREATE INDEX IF NOT EXISTS idx_dungeon_runs_player_history
  ON dungeon_runs(telegram_id, created_at DESC);
CREATE TABLE IF NOT EXISTS dungeon_run_events (
  event_id TEXT PRIMARY KEY,
  run_id TEXT NOT NULL,
  telegram_id TEXT NOT NULL,
  floor INTEGER NOT NULL CHECK (floor BETWEEN 1 AND 15),
  route_id TEXT NOT NULL CHECK (route_id IN ('crystal', 'workshop', 'sealed', 'trial')),
  event_type TEXT NOT NULL,
  outcome_json TEXT NOT NULL,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  UNIQUE (run_id, floor),
  FOREIGN KEY (run_id) REFERENCES dungeon_runs(run_id),
  FOREIGN KEY (telegram_id) REFERENCES players(telegram_id)
);
CREATE TABLE IF NOT EXISTS dungeon_materials (
  telegram_id TEXT NOT NULL,
  material_id TEXT NOT NULL CHECK (material_id IN ('crystal_shard', 'machine_part', 'reinforced_plate', 'ancient_core')),
  quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY (telegram_id, material_id),
  FOREIGN KEY (telegram_id) REFERENCES players(telegram_id)
);
CREATE INDEX IF NOT EXISTS idx_dungeon_events_player
  ON dungeon_run_events(telegram_id, created_at DESC);
