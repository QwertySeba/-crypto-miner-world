-- Proposed 2x mining economy scale.
-- Explicit old-value guards make this data migration safe against accidental re-application.
UPDATE miners SET price=1000, income_per_hour=6
WHERE id='pixel-miner-1' AND price=500 AND income_per_hour=3;

UPDATE miners SET price=5000, income_per_hour=36
WHERE id='pixel-miner-rare' AND price=2500 AND income_per_hour=18;

UPDATE miners SET price=16000, income_per_hour=130
WHERE id='pixel-miner-epic' AND price=8000 AND income_per_hour=65;

UPDATE miners SET price=44000, income_per_hour=400
WHERE id='pixel-miner-legendary' AND price=22000 AND income_per_hour=200;

UPDATE miners SET price=90000, income_per_hour=900
WHERE id='pixel-miner-mythic' AND price=45000 AND income_per_hour=450;
