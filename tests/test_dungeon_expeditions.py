import sqlite3
from pathlib import Path

MIGRATION = Path(__file__).resolve().parents[1] / "migrations" / "0008_dungeon_expeditions.sql"


def make_db():
    db = sqlite3.connect(":memory:")
    db.execute("PRAGMA foreign_keys=ON")
    db.execute("CREATE TABLE players (telegram_id TEXT PRIMARY KEY, coins INTEGER NOT NULL DEFAULT 0)")
    db.executescript(MIGRATION.read_text(encoding="utf-8"))
    db.execute("INSERT INTO players(telegram_id, coins) VALUES('1001', 12345)")
    return db


def test_migration_creates_isolated_tables_without_touching_coins():
    db = make_db()
    names = {r[0] for r in db.execute("SELECT name FROM sqlite_master WHERE type='table'")}
    assert {"dungeon_player_state", "dungeon_runs", "dungeon_run_events", "dungeon_materials"} <= names
    assert db.execute("SELECT coins FROM players WHERE telegram_id='1001'").fetchone()[0] == 12345


def test_only_one_active_run_per_player():
    db = make_db()
    db.execute("INSERT INTO dungeon_runs(run_id,telegram_id,difficulty) VALUES('r1','1001','scout')")
    try:
        db.execute("INSERT INTO dungeon_runs(run_id,telegram_id,difficulty) VALUES('r2','1001','deep')")
    except sqlite3.IntegrityError:
        pass
    else:
        raise AssertionError("A player must not have two active expeditions")


def test_floor_event_is_idempotent():
    db = make_db()
    db.execute("INSERT INTO dungeon_runs(run_id,telegram_id,difficulty) VALUES('r1','1001','scout')")
    values=("r1:1","r1","1001",1,"crystal","crystal_deposit","{}",100)
    sql="INSERT OR IGNORE INTO dungeon_run_events(event_id,run_id,telegram_id,floor,route_id,event_type,outcome_json,created_at) VALUES(?,?,?,?,?,?,?,?)"
    db.execute(sql, values)
    db.execute(sql, values)
    assert db.execute("SELECT COUNT(*) FROM dungeon_run_events").fetchone()[0] == 1


def test_key_and_material_constraints():
    db=make_db()
    db.execute("INSERT INTO dungeon_player_state(telegram_id) VALUES('1001')")
    assert db.execute("SELECT keys_available FROM dungeon_player_state WHERE telegram_id='1001'").fetchone()[0] == 1
    try:
        db.execute("INSERT INTO dungeon_materials(telegram_id,material_id,quantity) VALUES('1001','unknown',1)")
    except sqlite3.IntegrityError:
        pass
    else:
        raise AssertionError("Unknown materials must be rejected")
