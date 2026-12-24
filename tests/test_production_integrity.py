from pathlib import Path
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

    def test_monthly_referral_settlement_reuses_daily_cron_on_utc_month_start(self):
        crons = self.wrangler.get("triggers", {}).get("crons", [])
        self.assertEqual(len(crons), 4)
        self.assertIn("0 0 * * *", crons)
        self.assertNotIn("0 0 1 * *", crons)
        self.assertIn('if(event.cron==="0 0 * * *"&&new Date().getUTCDate()===1)await settleMonthlyReferralRewards(env)', self.worker)
        self.assertIn("INSERT OR IGNORE INTO monthly_referral_rewards", self.worker)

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

if __name__ == "__main__":
    unittest.main()
