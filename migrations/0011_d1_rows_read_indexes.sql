-- Targeted indexes for high-frequency and leaderboard queries.
-- Index creation is intentionally isolated in a migration so it can be applied
-- after checking the production D1 Rows Read quota.

CREATE INDEX IF NOT EXISTS idx_players_mining_cycle_due
ON players(mining_cycle_ends_at)
WHERE mining_cycle_ends_at > 0
  AND (auto_claim = 1 OR mining_claim_ready = 0);

CREATE INDEX IF NOT EXISTS idx_transactions_player_asset_created
ON transactions(telegram_id, asset, created_at);

CREATE INDEX IF NOT EXISTS idx_miner_instances_player_miner
ON miner_instances(telegram_id, miner_id);

CREATE INDEX IF NOT EXISTS idx_referral_profiles_referred_by_created
ON referral_profiles(referred_by, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_referral_contribution_contributor_period
ON referral_contribution_events(contributor_id, status, occurred_at, event_type);

CREATE INDEX IF NOT EXISTS idx_referral_contribution_beneficiary
ON referral_contribution_events(beneficiary_id, status, referral_level);

CREATE INDEX IF NOT EXISTS idx_snapshot_progress_player_type
ON snapshot_progress_events(telegram_id, event_type);

CREATE INDEX IF NOT EXISTS idx_snapshot_progress_player_recent
ON snapshot_progress_events(telegram_id, occurred_at DESC, event_id DESC);

CREATE INDEX IF NOT EXISTS idx_xp_events_week_player
ON xp_events(week_key, telegram_id);

CREATE INDEX IF NOT EXISTS idx_season_xp_events_season_player
ON season_xp_events(season_id, telegram_id);
