from pathlib import Path
import sqlite3
import re
import tomllib
import unittest


ROOT = Path(__file__).resolve().parents[1]


class ProductionIntegrityTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.worker = (ROOT / "worker.js").read_text(encoding="utf-8")
        cls.html = (ROOT / "public" / "index.html").read_text(encoding="utf-8")
        cls.wrangler = tomllib.loads((ROOT / "wrangler.toml").read_text(encoding="utf-8"))

    def test_static_routes_use_uploaded_assets_binding(self):
        self.assertIn("if(env.ASSETS)return env.ASSETS.fetch(req);", self.worker)
        self.assertIn('url.pathname==="/"||url.pathname==="/index.html"||url.pathname==="/styles.css"||url.pathname==="/app.js"', self.worker)

    def test_power_leaderboard_uses_individual_miner_instances(self):
        match = re.search(r'if\(type==="power"\)sql="([^"]+)"', self.worker)
        self.assertIsNotNone(match, "Power leaderboard SQL was not found")
        sql = match.group(1)
        self.assertIn("miner_instances mi", sql)
        self.assertIn("mi.upgrade_level", sql)
        self.assertNotIn("inventory i", sql)

    def test_daily_coin_reports_skip_players_with_no_positive_earnings(self):
        start = self.worker.index("async function queueDailyCoinStats")
        end = self.worker.index("async function drainBotNotificationOutbox", start)
        query = self.worker[start:end]
        self.assertIn("HAVING COALESCE(SUM(t.amount),0)>0", query)

    def test_leaderboard_cache_refreshes_hourly_to_reduce_d1_writes(self):
        self.assertIn("if(new Date().getUTCMinutes()===0)await refreshLeaderboardCache(env)", self.worker)
        self.assertNotIn("getUTCMinutes()%15", self.worker)

    def test_leaderboard_cache_refresh_updates_only_changed_rows_and_removes_stale_rows(self):
        self.assertIn("ON CONFLICT(board_type,period_key,telegram_id) DO UPDATE", self.worker)
        self.assertIn("WHERE leaderboard_cache.display_name IS NOT excluded.display_name OR leaderboard_cache.score IS NOT excluded.score", self.worker)
        self.assertIn("DELETE FROM leaderboard_cache WHERE board_type=? AND (period_key<>? OR telegram_id NOT IN", self.worker)
        self.assertNotIn('DELETE FROM leaderboard_cache WHERE board_type=?")', self.worker)

        db = sqlite3.connect(":memory:")
        db.execute("""CREATE TABLE leaderboard_cache(
            board_type TEXT NOT NULL, period_key TEXT NOT NULL, telegram_id TEXT NOT NULL,
            display_name TEXT NOT NULL, score REAL NOT NULL, rank INTEGER NOT NULL,
            secondary_count INTEGER NOT NULL, updated_at INTEGER NOT NULL,
            PRIMARY KEY(board_type,period_key,telegram_id))""")
        source = "SELECT telegram_id,display_name,score,secondary_count FROM source_scores"
        db.execute("CREATE TABLE source_scores(telegram_id TEXT,display_name TEXT,score REAL,secondary_count INTEGER)")
        db.executemany("INSERT INTO source_scores VALUES(?,?,?,?)", [
            ("p1","Player 1",100,0), ("p2","Player 2",50,0)])
        insert = """WITH scores AS (""" + source + """), ranked AS (
            SELECT telegram_id,display_name,score,secondary_count,
            ROW_NUMBER() OVER(ORDER BY score DESC,telegram_id ASC) rank FROM scores)
            INSERT INTO leaderboard_cache(board_type,period_key,telegram_id,display_name,score,rank,secondary_count,updated_at)
            SELECT ?,?,telegram_id,display_name,score,rank,secondary_count,? FROM ranked WHERE 1
            ON CONFLICT(board_type,period_key,telegram_id) DO UPDATE SET
            display_name=excluded.display_name,score=excluded.score,rank=excluded.rank,
            secondary_count=excluded.secondary_count,updated_at=excluded.updated_at
            WHERE leaderboard_cache.display_name IS NOT excluded.display_name
            OR leaderboard_cache.score IS NOT excluded.score
            OR leaderboard_cache.rank IS NOT excluded.rank
            OR leaderboard_cache.secondary_count IS NOT excluded.secondary_count"""
        delete = "DELETE FROM leaderboard_cache WHERE board_type=? AND (period_key<>? OR telegram_id NOT IN (SELECT telegram_id FROM (" + source + ")))"
        db.execute(delete, ("xp","all"))
        db.execute(insert, ("xp","all",100))
        first_total = db.total_changes
        db.execute(delete, ("xp","all"))
        db.execute(insert, ("xp","all",200))
        self.assertEqual(db.total_changes, first_total)
        db.execute("UPDATE source_scores SET score=120 WHERE telegram_id='p1'")
        db.execute(delete, ("xp","all"))
        db.execute(insert, ("xp","all",300))
        self.assertEqual(db.execute("SELECT score,rank,updated_at FROM leaderboard_cache WHERE telegram_id='p1'").fetchone(), (120.0,1,300))
        db.execute("DELETE FROM source_scores WHERE telegram_id='p2'")
        db.execute(delete, ("xp","all"))
        db.execute(insert, ("xp","all",400))
        self.assertEqual(db.execute("SELECT telegram_id FROM leaderboard_cache").fetchall(), [("p1",)])

    def test_monthly_referral_settlement_reuses_daily_cron_on_utc_month_start(self):
        crons = self.wrangler.get("triggers", {}).get("crons", [])
        self.assertEqual(len(crons), 4)
        self.assertNotIn("*/15 * * * *", crons)
        self.assertIn("if(new Date().getUTCMinutes()===0)await refreshLeaderboardCache(env)", self.worker)
        self.assertIn("0 0 * * *", crons)
        self.assertNotIn("0 0 1 * *", crons)
        self.assertIn('if(event.cron==="0 0 * * *"&&new Date().getUTCDate()===1)await settleMonthlyReferralRewards(env)', self.worker)
        self.assertIn("INSERT OR IGNORE INTO monthly_referral_rewards", self.worker)


    def test_three_language_switcher_uses_local_storage_and_supports_arabic_rtl(self):
        app = (ROOT / "public" / "app.js").read_text(encoding="utf-8")
        html = (ROOT / "public" / "index.html").read_text(encoding="utf-8")
        css = (ROOT / "public" / "styles.css").read_text(encoding="utf-8")
        self.assertIn('data-lang="en"', html)
        self.assertIn('data-lang="ru"', html)
        self.assertIn('data-lang="ar"', html)
        self.assertIn('localStorage.setItem("cmw_language",lang);location.reload()', app)
        self.assertIn('document.documentElement.dir=currentLanguage==="ar"?"rtl":"ltr"', app)
        self.assertIn('const AR_I18N=', app)
        self.assertIn('html[dir="rtl"] body{direction:rtl}', css)
        self.assertNotIn('api("/api/settings/language"', app)

    def test_weekly_and_monthly_prize_pools_match_server_payouts(self):
        for label in ("НЕДЕЛЬНЫЙ ПРИЗОВОЙ ФОНД", "ПРИЗОВОЙ ФОНД МЕСЯЦА"):
            self.assertRegex(self.html, re.escape(label) + r"[\s\S]{0,100}?5\s?000\s*<small>COINS</small>")
        self.assertEqual(self.html.count("🥇 2 500 · 🥈 1 500 · 🥉 1 000"), 2)
        self.assertNotIn("🥇 25 000 · 🥈 15 000 · 🥉 10 000", self.html)
        self.assertNotRegex(self.html, r"(?:НЕДЕЛЬНЫЙ ПРИЗОВОЙ ФОНД|ПРИЗОВОЙ ФОНД МЕСЯЦА)[\s\S]{0,100}?50\s?000")

    def test_referral_docs_use_current_bot_and_activity_events(self):
        docs = (ROOT / "docs" / "REFERRALS.md").read_text(encoding="utf-8")
        self.assertIn("CryptoMinerWorld_bot", docs)
        self.assertIn("miner_upgrade", docs)
        self.assertIn("base_upgrade", docs)
        self.assertIn("mining_claim", docs)
        self.assertNotIn("akciomania_bot", docs)
        self.assertNotIn("Pixel Tap", docs)



    def test_api_errors_do_not_expose_internal_exception_details(self):
        worker = (ROOT / "worker.js").read_text(encoding="utf-8")
        self.assertIn('return json({error:"Внутренняя ошибка сервера",ray},500)', worker)
        self.assertIn('return json({error:"Ошибка проверки Telegram",ray},500)', worker)
        self.assertNotIn('return json({error:"Внутренняя ошибка сервера",detail,ray},500)', worker)
        self.assertNotIn('detail:String(error?.message||error)', worker)


    def test_referral_token_pool_split_is_separate_from_fixed_direct_bonus(self):
        worker = (ROOT / "worker.js").read_text(encoding="utf-8")
        app = (ROOT / "public" / "app.js").read_text(encoding="utf-8")
        html = (ROOT / "public" / "index.html").read_text(encoding="utf-8")
        self.assertIn("tokenPoolSplit:{level1Percent:70,level2Percent:30}", worker)
        self.assertIn("referralPoolLevel1", app)
        self.assertIn("referralPoolLevel2", app)
        self.assertIn("referralPoolNote", html)
        self.assertIn("separate 70/30 pool", app)
        self.assertIn("No fixed 500-token bonus", app)


    def test_base_technology_research_is_bounded_coin_only_and_additive(self):
        worker = (ROOT / "worker.js").read_text(encoding="utf-8")
        app = (ROOT / "public" / "app.js").read_text(encoding="utf-8")
        html = (ROOT / "public" / "index.html").read_text(encoding="utf-8")
        migration = (ROOT / "migrations" / "0007_player_technologies.sql").read_text(encoding="utf-8")
        self.assertIn('if(url.pathname==="/api/technology/upgrade"&&req.method==="POST")', worker)
        self.assertIn("Math.min(9,Number(row?.total||0))*0.02", worker)
        self.assertIn("costs:[2000,6000,15000]", worker)
        self.assertIn("requiredBaseLevel:1", worker)
        self.assertIn("requiredBaseLevel:2", worker)
        self.assertIn("requiredBaseLevel:3", worker)
        self.assertIn('api("/api/technology/upgrade"', app)
        self.assertIn('id="technologyCard"', html)
        self.assertIn("CREATE TABLE IF NOT EXISTS player_technologies", migration)
        self.assertIn("CHECK (level BETWEEN 0 AND 3)", migration)
        technology_route = worker[worker.index('if(url.pathname==="/api/technology/upgrade"'):worker.index('if(url.pathname==="/api/miner/upgrade"')]
        self.assertNotIn("telegram_stars", technology_route)

        db = sqlite3.connect(":memory:")
        db.execute("CREATE TABLE players(telegram_id TEXT PRIMARY KEY)")
        db.executescript(migration)
        db.executescript(migration)
        db.execute("INSERT INTO players VALUES('player-1')")
        db.execute("INSERT INTO player_technologies(telegram_id,technology_id,level) VALUES('player-1','cooling',3)")
        self.assertEqual(db.execute("SELECT SUM(level) FROM player_technologies WHERE telegram_id='player-1'").fetchone()[0], 3)
        with self.assertRaises(sqlite3.IntegrityError):
            db.execute("INSERT INTO player_technologies(telegram_id,technology_id,level) VALUES('player-1','cooling',4)")

    def test_balanced_coins_economy_costs_and_preserves_stars_prices(self):
        worker = (ROOT / "worker.js").read_text(encoding="utf-8")
        app = (ROOT / "public" / "app.js").read_text(encoding="utf-8")
        migration = (ROOT / "migrations" / "0006_mining_economy_scale_2x.sql").read_text(encoding="utf-8")
        self.assertIn("mi.upgrade_level*3", worker)
        self.assertIn("1000*(level+1)", worker)
        self.assertIn("1000*(Number(current.upgrade_level)+1)", worker)
        self.assertIn("{2:1000,3:3000,4:8000,5:20000}", worker)
        self.assertIn("nextCost:1000", app)
        self.assertIn("nextUpgradeCost:1000", app)
        self.assertIn('state={base:{level:1,name:"Basic",nextCost:1000}', app)
        self.assertIn("upgradeLevel:0,nextUpgradeCost:1000", app)
        self.assertNotIn("nextUpgradeCost:5000", app)
        self.assertIn('const starPrices={"pixel-miner-1":50,"pixel-miner-rare":150,"pixel-miner-epic":350,"pixel-miner-legendary":700,"pixel-miner-mythic":1400}', worker)
        self.assertNotIn("5000*(level+1)", worker)
        self.assertNotIn("5000*(Number(current.upgrade_level)+1)", worker)
        self.assertNotIn("{2:10000,3:30000,4:80000,5:200000}", worker)
        self.assertNotIn("UPDATE players", migration)
        self.assertNotIn("UPDATE transactions", migration)

        db = sqlite3.connect(":memory:")
        db.execute("CREATE TABLE miners(id TEXT PRIMARY KEY,price INTEGER,income_per_hour INTEGER)")
        old = [
            ("pixel-miner-1",500,3),
            ("pixel-miner-rare",2500,18),
            ("pixel-miner-epic",8000,65),
            ("pixel-miner-legendary",22000,200),
            ("pixel-miner-mythic",45000,450),
        ]
        db.executemany("INSERT INTO miners VALUES(?,?,?)", old)
        db.executescript(migration)
        expected = [
            ("pixel-miner-1",1000,6),
            ("pixel-miner-rare",5000,36),
            ("pixel-miner-epic",16000,130),
            ("pixel-miner-legendary",44000,400),
            ("pixel-miner-mythic",90000,900),
        ]
        self.assertEqual(db.execute("SELECT id,price,income_per_hour FROM miners ORDER BY price").fetchall(), expected)
        db.executescript(migration)
        self.assertEqual(db.execute("SELECT id,price,income_per_hour FROM miners ORDER BY price").fetchall(), expected)

    def test_telegram_community_social_task_uses_membership_verification_and_one_time_reward(self):
        worker = self.worker
        app = (ROOT / "public" / "app.js").read_text(encoding="utf-8")
        self.assertIn('telegram_community:{chat:"@CryptoMinerWorldCommunity"', worker)
        self.assertIn('getChatMember?chat_id=', worker)
        self.assertIn("task_id IN ('telegram_channel','telegram_community')", worker)
        self.assertIn("telegram_community", app)
        self.assertIn("data-social-claim=", app)
        self.assertIn("+1000 ◈ · +25 XP", app)
        self.assertIn("INSERT OR IGNORE INTO social_task_claims", worker)
        self.assertIn("WHERE changes()>0", worker)


    def test_community_moderation_is_scoped_and_uses_persistent_strikes(self):
        worker = self.worker
        migration = (ROOT / "migrations" / "0013_community_moderation.sql").read_text(encoding="utf-8")
        self.assertIn('String(chat.username||"").toLowerCase()!=="cryptominercworldcommunity"', worker)
        self.assertIn('getChatMember', worker)
        self.assertIn('deleteMessage', worker)
        self.assertIn('restrictChatMember', worker)
        self.assertIn('SELECT strikes,last_violation_at,last_message_hash,last_message_at,repeat_count FROM community_moderation', worker)
        self.assertIn('strikes>=3?now+86400:null', worker)
        self.assertIn('SPONSOR_ADMIN_IDS', worker)
        self.assertIn('CREATE TABLE IF NOT EXISTS community_moderation', migration)
        self.assertIn('CREATE TABLE IF NOT EXISTS community_moderation_log', migration)
        self.assertNotIn('UPDATE players', migration)
        self.assertNotIn('UPDATE transactions', migration)

        db = sqlite3.connect(":memory:")
        db.executescript(migration)
        db.execute("INSERT INTO community_moderation(chat_id,user_id,strikes,last_violation_at,updated_at) VALUES('chat','user',2,100,100)")
        db.execute("INSERT INTO community_moderation_log(chat_id,user_id,violation_type,strike,created_at) VALUES('chat','user','unapproved_link',3,101)")
        self.assertEqual(db.execute("SELECT strikes FROM community_moderation WHERE chat_id='chat' AND user_id='user'").fetchone(), (2,))
        self.assertEqual(db.execute("SELECT count(*) FROM community_moderation_log").fetchone(), (1,))
        db.executescript(migration)
        self.assertEqual(db.execute("SELECT count(*) FROM community_moderation_log").fetchone(), (1,))


if __name__ == "__main__":
    unittest.main()
