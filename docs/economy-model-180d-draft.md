# Crypto Miner World — 180-day economy model (draft)

**Status:** analysis artifact only. Not approved for production. No production code, D1 rows, player balances, miner instances, XP, referrals, or transactions are changed by this document.

## 1. Verified production baseline (read-only)

Live D1 catalog on 2026-12-21:

| Miner | ID | Price (Coins) | Income (Coins/hour) | Power (TH/s) |
|---|---|---:|---:|---:|
| Pixel Miner I | pixel-miner-1 | 500 | 3 | 10 |
| Neon Miner R | pixel-miner-rare | 2,500 | 18 | 25 |
| Quantum Miner X | pixel-miner-epic | 8,000 | 65 | 60 |
| Nova Core L | pixel-miner-legendary | 22,000 | 200 | 150 |
| Aether Core Ω | pixel-miner-mythic | 45,000 | 450 | 300 |

Current Worker mechanics verified in source:
- Miner upgrade income: base income + 1.5 Coins/hour per upgrade level.
- Miner upgrade price: 2,500 × (current level + 1).
- Base multipliers: 1.00 / 1.10 / 1.25 / 1.45 / 1.70.
- Base upgrade prices: 5,000 / 15,000 / 40,000 / 100,000 Coins.
- Miner sale return: 25% of base purchase price, plus accrued mining settlement; upgrade costs are not refunded.
- Mining cycle: 4 hours; manual claim settles one cycle. Auto-claim settles completed cycles and costs 250 Telegram Stars once, permanently.
- New accounts currently start with 500 Coins and no miner. Total installed miner limit is 10.

## 2. Draft economy parameters for modeling

These are a revised candidate, not a final approval:

| Miner | Price | Candidate base income/hour | Purchase payback (active hours) |
|---|---:|---:|---:|
| Pixel | 500 | 7.2 | 69.4 |
| Neon | 2,500 | 23 | 108.7 |
| Quantum | 8,000 | 71 | 112.7 |
| Nova | 22,000 | 202 | 108.9 |
| Aether | 45,000 | 458 | 98.3 |

Rationale:
- The earlier draft (4 / 14 / 42 / 110 / 300) would reduce live base income for Neon, Quantum, Nova, and Aether. It is rejected as an unsafe candidate.
- The revised candidate does not lower any live miner's base income.
- With a 30% sale return, class-to-class replacement payback is approximately 149–151 active mining hours:
  - Pixel → Neon: 148.7 h
  - Neon → Quantum: 151.0 h
  - Quantum → Nova: 149.6 h
  - Nova → Aether: 150.0 h

### Miner upgrades
- +8% multiplicative income per level.
- Levels L0–L5 multipliers: 1.000000 / 1.08 / 1.1664 / 1.259712 / 1.360489 / 1.469328.
- Upgrade cost as percentage of miner's base purchase price: 10% / 15% / 20% / 25% / 30%.
- Total cost to upgrade one miner from L0 to L5: 100% of its base purchase price.
- Sale does not refund upgrade costs.

### Base
- Multipliers: L1 1.00, L2 1.12, L3 1.28, L4 1.48, L5 1.75.
- Candidate dynamic price for next base level:
  `cost = max(minimum_cost, ceil(raw_farm_hourly_income × (next_multiplier − current_multiplier) × 336))`
- Minimum costs for transitions to L2/L3/L4/L5: 500 / 1,000 / 2,000 / 4,000 Coins.
- 336 represents 16 active mining hours/day × 21 days. Therefore the target payback is 21 days for the medium-activity assumption, 42 days at 8 hours/day, and 14 days at 24 hours/day.
- Dynamic cost must be calculated from raw farm income before applying the base multiplier.

### Unchanged parameters
- 10 installed miner slots.
- 4-hour mining cycles.
- Auto-claim: 250 Telegram Stars, one-time permanent purchase.
- Existing miner Stars prices remain unchanged: 50 / 150 / 350 / 700 / 1,400.
- Existing account balances, ownership, miner levels, transaction history, XP, referral history, and Snapshot history must remain intact.
- A free starter Pixel miner is not included in the core simulation; it remains an optional retention decision and must not be silently granted to existing accounts.

## 3. 180-day simulation

### Assumptions
- Starting account: 500 Coins, immediately spent on one Pixel miner; no free miner.
- Activity cases:
  - Low: 2 claims/day = 8 active mining hours/day.
  - Medium: 4 claims/day = 16 active mining hours/day.
  - High/Auto-claim: 6 completed cycles/day = 24 active mining hours/day.
- The player reinvests Coins using this fixed progression path:
  1. Fill all 10 slots with Pixel miners.
  2. Upgrade the base to L5 using the dynamic formula.
  3. Replace Pixel miners one at a time with Aether miners, receiving 30% of each Pixel base price.
  4. Upgrade all Aether miners to L5.
- No task, sponsor, referral, leaderboard, or seasonal rewards are included.
- No new technology/infrastructure sinks are included.
- The model assumes mining cycles are continuously completed at the chosen daily activity rate. It is a deterministic progression scenario, not a forecast of actual user behavior.

### Milestones and end-state

| Activity | 10 Pixel slots | Base L5 | 10 Aether L5 | End-state income/hour | Daily income | Coins remaining at day 180 |
|---|---:|---:|---:|---:|---:|---:|
| Low — 8 h/day | Day 27 | Day 53 | Day 123 | 11,776.7 | 94,213 | 5.51m |
| Medium — 16 h/day | Day 15 | Day 28 | Day 63 | 11,776.7 | 188,427 | 22.27m |
| High — 24 h/day | Day 11 | Day 19 | Day 44 | 11,776.7 | 282,640 | 39.00m |

End-state calculation:
- Aether L5 income = 458 × 1.08^5 = 672.9523 Coins/hour per miner.
- Ten Aether L5 miners = 6,729.5226 raw Coins/hour.
- Base L5 multiplier 1.75 = 11,776.6645 Coins/hour.
- At 8 / 16 / 24 active hours per day: approximately 94,213 / 188,427 / 282,640 Coins/day.

### Conservative alternative: remain with Pixel miners
If a player fills ten Pixel slots, upgrades all to L5, reaches base L5, and does not replace them with higher classes, hourly income is 185.14 Coins/hour. Approximate day-180 balances in this alternative are:
- 8 h/day: 184k Coins
- 16 h/day: 449k Coins
- 24 h/day: 714k Coins

**Calculation correction:** the milestones above were re-run with a daily, ordered purchase loop. The first draft understated milestone times by 1–3 days. The final balances and end-state hourly rate remain effectively unchanged (rounding only).

### Inflation warning
The high-progression scenario generates multi-million Coin balances by day 180 because, after the farm is fully developed, there are not enough recurring sinks in the modeled economy. At medium activity the modeled balance is about 22.27m Coins; at high activity about 39.00m.

Before production approval, design scalable Coin sinks (technology, infrastructure, optional convenience, cosmetics that do not increase income, and season systems). Their costs should scale with farm output or expected daily production; fixed low-price sinks will not absorb endgame issuance. Do not tie Coins directly to future token conversion.

## 4. Existing-account impact check

Known advanced account configuration from the prior audit: 10 Aether miners at L5, base L5.
- Current production rate: 10 × (450 + 5 × 1.5) × 1.70 = 7,777.5 Coins/hour.
- Candidate rate: 10 × 458 × 1.08^5 × 1.75 = 11,776.7 Coins/hour.
- Candidate increase: approximately 51.4%.

This is a buff, not a balance reset. However, the size of this increase and the 180-day inflation result require explicit review before production.

## 5. Implementation map (not implemented)

### Backend
- Update D1 `miners.income_per_hour` to the approved catalog values.
- Update `miningRate()` and the profile aggregation query to use multiplicative upgrade factors rather than `income_per_hour + level * 1.5`.
- Update `/api/miner/upgrade` to price each level as a percentage of the miner's base price, retaining the existing atomic D1 batch and concurrency guards.
- Update `/api/base/upgrade` to calculate dynamic price from raw farm hourly income, with minimum costs and atomic guards against concurrent upgrades.
- Update `/api/miner/sell` to return 30% of base purchase price, preserving accrued mining settlement and transaction history.
- Keep Stars invoices and Auto-claim price unchanged.

### Frontend
- Update `public/app.js` shop and inventory calculations to match the server exactly.
- Show income/hour, income/4-hour cycle, current upgrade level, next upgrade cost, sale return, and payback.
- Update base card with the server-calculated next cost.
- Keep RU/EN labels and formatting consistent.
- Search for duplicated embedded UI/logic in `worker.js` and update any active fallback copy to avoid server/client formula drift.

### Safe cycle migration
A global rate change must not reprice a partially completed 4-hour cycle.
- Add a per-player mining-cycle rate snapshot (for example, `mining_cycle_rate`) and an economy version.
- Before activating the new catalog, backfill the current cycle's old effective hourly rate for every existing player, using the current catalog, old +1.5-per-level formula, and current base multiplier.
- A completed claim-ready reward remains unchanged.
- Set the new rate snapshot only when a new 4-hour cycle begins.
- The deployment sequence must ensure the old Worker can continue to settle existing cycles at the old rate until the compatible Worker is live. Do not simply update catalog values first and let the old Worker recalculate a partially completed cycle at new rates.

### Data invariants
- No reset or rewrite of player Coins/Gems.
- No deletion or recreation of players, inventory, miner_instances, transactions, XP, referral, outbox, achievement, season, or Snapshot records.
- Preserve all existing miner instance IDs and upgrade levels.
- No retroactive grant of starter miners to existing accounts.
- Do not reverse historical sponsor rewards.
- Historical game-related rows remain historical records; do not reintroduce games into the product.

## 6. Required validation before any production release
1. Snapshot counts and sums for players, balances, miner instances, transactions, XP, referrals, and Snapshot records before and after migration.
2. Verify each miner's L0–L5 income and each upgrade price.
3. Verify dynamic base cost at each base level, including minimum-cost floors and rounding.
4. Verify no double-charge under concurrent miner/base upgrade requests.
5. Verify sale refund = 30% of base price and upgrade costs are not refunded.
6. Verify partial 4-hour cycles retain the old rate and the next cycle uses the new rate.
7. Verify manual claims and Auto-claim, including cycle boundaries and fractional remainder.
8. Verify RU/EN shop, inventory, base card, and payback displays.
9. Run tests against a staging database first; no synthetic purchases or writes against production for testing.
10. Production release requires explicit user approval after the draft economy and sink schedule are reviewed.

## 7. Current status
- Production was inspected read-only.
- This document is a draft analysis artifact on a separate branch.
- No production Worker deployment, D1 mutation, or player-data change has been performed.


## 8. Coin-sink design — proposal only

The sink system must not tax users for simply owning miners, must not reduce already-earned balances, and must not provide income multipliers that accelerate Coin inflation. All purchases below are optional and must not be prerequisites for collecting mining rewards.

### 8.1 Dynamic pricing unit

Define `D = current effective farm income per hour × 16`, calculated from the player's current miner levels and base multiplier. This is a fixed reference unit for every account, independent of whether the player manually claims 8, 16, or 24 hours/day. The UI may show the 8h and 24h earning equivalents, but must not change the price basis based on a self-selected activity setting.

Costs should be calculated at purchase time, rounded up to whole Coins, and stored as immutable transaction amounts. Never recalculate historical purchases after a balance or farm change.

### 8.2 One-time technology research

Four non-income branches, five levels each. Candidate level costs as a share of D:

| Level | Cost |
|---|---:|
| 1 | 0.10 × D |
| 2 | 0.15 × D |
| 3 | 0.25 × D |
| 4 | 0.40 × D |
| 5 | 0.60 × D |

Total per branch = 1.50 × D. Four branches = 6 × D over the full tree.

Branches and rewards should be utility/identity only, not direct mining-income bonuses:
- Energy Systems: visual base themes, expanded analytics, energy-flow statistics.
- Production Systems: extra farm layouts, historical performance charts, miner comparison tools.
- Automation Systems: additional automation presets and notification preferences; must not bypass the existing one-time Auto-claim Stars purchase.
- Infrastructure: profile frames, base appearance, equipment display slots, and extra non-economic customization.

These are candidate costs and reward definitions; exact feature scope must be validated before implementation.

### 8.3 Infrastructure projects

Five optional permanent projects, each with a one-time cost of 0.25 / 0.40 / 0.60 / 0.85 / 1.10 × D. Total = 3.20 × D.

Rewards are presentation, convenience, or information only:
- expanded visual base;
- additional profile and farm presentation options;
- deeper mining history and export;
- additional saved dashboard layouts;
- custom notification and report presets.

No project should increase Coins/hour, shorten the 4-hour cycle, or expand the 10-miner limit without a separate balance review.

### 8.4 Seasonal and cosmetic sinks

- Seasonal cosmetic collections: optional items priced from 0.05 × D to 0.50 × D depending on rarity.
- Premium visual base skins and miner effects: 0.25 × D to 1.50 × D.
- Profile titles, frames, badges, and farm themes: 0.05 × D to 0.75 × D.
- Cosmetic purchases must not affect income, power, claim frequency, task eligibility, referral qualification, or Snapshot weighting.
- Avoid loot boxes with random paid outcomes. Use transparent direct purchases and publish item contents/prices.

### 8.5 Endgame inflation control

Even the proposed 9.2 × D one-time research/infrastructure spend (6 × D technology + 3.2 × D infrastructure) will not by itself absorb a mature farm's long-term issuance. It is a finite sink, and cosmetic demand is voluntary. Do not claim that this solves inflation.

Before release, compare three policy options in simulation:
1. **No income soft cap:** preserve all calculated income and accept that wealthy users may accumulate large balances; provide aspirational optional sinks.
2. **Progression soft cap:** preserve displayed nominal income but introduce diminishing marginal rewards above a disclosed threshold. This materially changes the mining promise and requires explicit product approval.
3. **Expand non-income endgame goals:** add recurring seasons, collectible visual sets, profile prestige, and public farm showcases with transparent fixed prices. This adds sinks but cannot guarantee that every user spends.

Initial recommendation for testing: option 1 plus option 3, with no mandatory upkeep, no balance confiscation, and no income reduction. Revisit only if observed issuance and spend data show persistent inflation after launch.

### 8.6 Mature-farm example

At the candidate mature-farm rate of 11,776.6645 Coins/hour and the medium 16h/day reference, D ≈ 188,427 Coins/day:
- Full technology tree: approximately 1,130,562 Coins.
- Five infrastructure projects: approximately 603,000 Coins.
- Combined one-time spend: approximately 1,733,562 Coins.
- This is about 9.2 days of medium-activity output, not enough to absorb the 180-day modeled surplus by itself.

### 8.7 Sink sensitivity — medium-activity stress test

Reference mature-farm output is 188,427 Coins/day at 16 active hours/day, so `D = 188,427 Coins`. The modeled medium-activity account reaches the mature 10×Aether-L5 farm around day 63. The table below assumes that, after maturity, the player buys the full 9.2×D one-time technology/infrastructure package and then buys one optional seasonal cosmetic package at each of four 30-day windows (days 90, 120, 150, 180).

| Optional seasonal package per 30-day window | One-time + seasonal spend | Approx. day-180 balance |
|---|---:|---:|
| None | 1.73m | 20.54m |
| 5×D | 5.50m | 16.77m |
| 10×D | 9.27m | 13.00m |
| 15×D | 13.04m | 9.23m |
| 20×D | 16.81m | 5.46m |

This is a sink-capacity stress test, not a user-behavior forecast. It assumes every optional package is purchased and affordable, and that purchases do not delay the farm's progression or reduce future mining output. Actual voluntary uptake will be lower or uneven. At 16h/day, even 5×D equals five days of medium-activity mining output every month; 20×D equals twenty days. These prices are therefore collector-tier ceilings, not recommended mandatory costs. The analysis confirms that cosmetic sinks cannot be assumed to eliminate inflation.

### 8.8 Upgrade-cost sensitivity — retention trade-off

A separate daily reinvestment simulation tested higher upgrade prices while keeping the candidate +8% income multiplier per level and all other parameters unchanged.

| L0→L5 total upgrade cost | Cost schedule as % of base price | Medium activity: mature farm day | Medium day-180 balance |
|---|---|---:|---:|
| 100% (current candidate) | 10 / 15 / 20 / 25 / 30% | 61 | ~22.49m |
| 150% | 15 / 22.5 / 30 / 37.5 / 45% | 68 | ~21.16m |
| 200% | 20 / 30 / 40 / 50 / 60% | 74 | ~20.04m |
| 300% | 30 / 45 / 60 / 75 / 90% | 82 | ~18.65m |
| 400% | 40 / 60 / 80 / 100 / 120% | 87 | ~17.67m |

Higher upgrade costs slow progression but only moderately reduce the medium-activity day-180 balance. At 8h/day, the 200% schedule delays a mature farm to roughly day 152; the 300% schedule does not reach the modeled mature farm within 180 days. This is a material retention cost for casual players. Do not raise upgrade costs solely to force Coin burns. Keep the 100% candidate as the balanced baseline until real cohort telemetry supports a change; treat 150–200% as sensitivity cases, not an approved economy.

### 8.7 Required telemetry before balancing further

Track daily, without storing unnecessary personal data:
- Coins issued by mining, tasks, sponsors, referrals, and season rewards;
- Coins spent by miner purchases, upgrades, base upgrades, and each sink category;
- median and 90th percentile balance by account age and farm tier;
- active mining hours and Auto-claim share;
- share of users purchasing optional sinks;
- progression time between miner classes and base levels.

Use aggregate cohorts to recalibrate sink costs. Do not change a user's existing balance or retroactively rewrite transactions.


## 9. Additional source audit — exact frontend/backend touchpoints

Read-only source inspection of `main` confirms the following implementation details:

### Worker
- `miningRate()` currently calculates each miner as `income_per_hour + upgrade_level × 1.5`, then applies the current base multiplier.
- `/api/miner/upgrade` currently charges `2,500 × (current_level + 1)`.
- `/api/base/upgrade` currently uses fixed prices `{2: 5,000, 3: 15,000, 4: 40,000, 5: 100,000}`.
- `/api/miner/sell` currently calculates the refund as `floor(base_price × 0.25)`.
- The profile response exposes base `incomeMultiplier`, `nextCost`, and `nextUpgradeCost`; these must be computed from the same authoritative server-side economy functions used by purchase and settlement routes.

### `public/app.js`
- Shop cards currently show income/hour, 4-hour income, and a simple purchase payback.
- Inventory cards currently duplicate the old `base_income + level × 1.5` formula and fixed upgrade-cost formula.
- The inventory sale button and its confirmation currently display a 25% refund. Both must change together with the backend refund rule.
- The base upgrade card currently displays the `nextCost` returned by the profile and calls `/api/base/upgrade`.
- The frontend must not independently reimplement dynamic base pricing or miner upgrade pricing. It should render authoritative server-returned fields such as `nextUpgradeCost`, `saleRefund`, and `incomePerHour`.

### Duplicate/embedded UI risk
The repository contains a substantial UI implementation embedded in `worker.js` as well as `public/app.js`. Before coding, verify which asset path is actually served in production and whether both copies are active. If both are active/fallbacks, update and validate both; do not leave two divergent economy implementations.

### Required shared response contract
For each miner instance, the profile API should return:
- `incomePerHour` — effective current hourly income after miner level and base multiplier;
- `incomePerCycle` — effective four-hour output;
- `upgradeLevel`, `nextUpgradeCost`;
- `saleRefund` — exact amount backend would credit;
- optional `paybackHours` for the next upgrade, derived from the incremental hourly income.

For the base card, return:
- current base level and multiplier;
- next multiplier;
- server-calculated next upgrade cost;
- expected incremental Coins/hour and estimated payback under 8h, 16h, and 24h activity assumptions.

The client should display these values, not calculate transaction-critical values itself.
