PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS players(telegram_id TEXT PRIMARY KEY,username TEXT,display_name TEXT NOT NULL,purchase_nonce TEXT,coins INTEGER NOT NULL DEFAULT 1000 CHECK(coins>=0),gems INTEGER NOT NULL DEFAULT 0 CHECK(gems>=0),created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS miners(id TEXT PRIMARY KEY,name TEXT NOT NULL,rarity TEXT NOT NULL,power INTEGER NOT NULL CHECK(power>=0),price INTEGER NOT NULL CHECK(price>=0),max_per_player INTEGER NOT NULL DEFAULT 3);
CREATE TABLE IF NOT EXISTS inventory(telegram_id TEXT NOT NULL,miner_id TEXT NOT NULL,quantity INTEGER NOT NULL DEFAULT 0 CHECK(quantity>=0),created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,PRIMARY KEY(telegram_id,miner_id),FOREIGN KEY(telegram_id) REFERENCES players(telegram_id),FOREIGN KEY(miner_id) REFERENCES miners(id));
CREATE TABLE IF NOT EXISTS transactions(id INTEGER PRIMARY KEY AUTOINCREMENT,telegram_id TEXT NOT NULL,type TEXT NOT NULL,asset TEXT NOT NULL,amount INTEGER NOT NULL,reference TEXT,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,FOREIGN KEY(telegram_id) REFERENCES players(telegram_id));
INSERT OR IGNORE INTO miners(id,name,rarity,power,price,max_per_player) VALUES('pixel-miner-1','Pixel Miner I','common',10,500,3);
ALTER TABLE players ADD COLUMN mining_updated_at INTEGER NOT NULL DEFAULT 0;
ALTER TABLE players ADD COLUMN mining_remainder REAL NOT NULL DEFAULT 0;
