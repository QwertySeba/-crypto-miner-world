-- Crypto Miner World: isolated economy test migration
-- TEST BRANCH ONLY. Do not apply to production without explicit approval.
-- Additive player field preserves the active cycle's old hourly rate across a catalog/formula switch.

ALTER TABLE players ADD COLUMN mining_cycle_rate REAL;

UPDATE players
SET mining_cycle_rate = (
  SELECT COALESCE(
    SUM(COALESCE(m.income_per_hour,m.power*0.30) + mi.upgrade_level*1.5)
    * CASE players.base_level
        WHEN 2 THEN 1.10
        WHEN 3 THEN 1.25
        WHEN 4 THEN 1.45
        WHEN 5 THEN 1.70
        ELSE 1.0
      END / 3600,
    0
  )
  FROM miner_instances mi
  JOIN miners m ON m.id=mi.miner_id
  WHERE mi.telegram_id=players.telegram_id
)
WHERE mining_cycle_ends_at > unixepoch()
  AND mining_claim_ready = 0;

UPDATE miners SET income_per_hour = CASE id
  WHEN 'pixel-miner-1' THEN 7.2
  WHEN 'pixel-miner-rare' THEN 23
  WHEN 'pixel-miner-epic' THEN 71
  WHEN 'pixel-miner-legendary' THEN 202
  WHEN 'pixel-miner-mythic' THEN 458
  ELSE income_per_hour
END
WHERE id IN ('pixel-miner-1','pixel-miner-rare','pixel-miner-epic','pixel-miner-legendary','pixel-miner-mythic');
