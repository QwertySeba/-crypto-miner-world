# Dungeon expeditions — pilot specification

The first expedition is **Abandoned Mine**, a 15-floor server-authoritative roguelike exploration feature inside the mining platform. It is not a return of removed arcade games, PvP, turn-based combat, or Boss Battle.

## Difficulty and rewards
- Recon: 80 Coins on a successful final trial; 45 Coins if completed with losses.
- Expedition: 140 / 85 Coins.
- Deep Mine: 200 / 125 Coins.
- Coins are awarded once at completion, not per floor. Materials are separate inventory resources.
- One free key regenerates every 24 hours; maximum stored keys: 2. No Stars key sales in the pilot.

## 15-floor loop
- Floors 1–14: choose one server-validated route: Crystal Tunnel, Old Workshop, or Sealed Passage.
- Floor 15: final guardian mechanism trial. The trial always completes the run; difficulty changes success probability and reward tier.
- Each floor resolves once per run. A unique run/floor event key prevents rerolls and duplicate material grants.
- One active run per Telegram account. Run state and event history persist in D1.

## Materials
Crystal Shard, Machine Part, Reinforced Plate, Ancient Core.

Crafting, equipment bonuses, trading, sponsored boosts, and Stars monetization are out of scope until the pilot economy is measured.

## Data safety
Migration 0008 adds isolated dungeon tables only. It does not update or delete existing players, Coins, miners, payments, referrals, Snapshot history, or historical game records. Apply only after a fresh encrypted production backup and isolated restore verification.
