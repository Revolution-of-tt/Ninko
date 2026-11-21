# S4b report: rival v2 (tiers, rank)
*Nov 20, 2026 · GDD v3.1 §10.1 · data v14 (`rivalTiers`) · docs/Rival_v2_spec.md · 481 tests pass · build passes*

## Engine
- **`src/engine/rivalProfile.ts`** (new): the base profile = `rival.rules` + `rival.v10` + `fights.rival` (today's rival). A tier = the base with that tier's `eco` / `fight` keys replaced; `fight: null` keeps `fights.rival`. **Posture:** from month 4, at the start of its turn, gap = (its Net Worth − yours) ÷ yours (Net Worth as on screen). At gap ≤ −`behindAt` the `behind` keys replace the normal ones for that month, at gap ≥ `aheadAt` the `ahead` keys do, fight keys included. **Tier 1 equals the base exactly** (tested), and every Stage 1 / S2 rival test stays green unchanged.
- **`rival.ts`** plays a profile:
  - Reserve: `reserveMode` "months" (today's rule) or "safe" = max(0, (1 + `reserveMonths`) × salaries − a Slow payday).
  - Fees: fixed L/M/H, or today's rule with `feeHighAt` / `feeLowAt`; `endgameFees` = High in the last month.
  - Building: `minBuildIncome` until `minBuildIncomeUntil`, `maxDens` / `maxVenues` (under construction counts), `densFrom`, `buildMinMonths`, `skipGamblingBelowTrust`.
  - Buying: `buyZones` "emptyThenShops" (never Villages), `buyPerMonth`, `buyFirst`.
  - Converting: `convert`, `convertMinGain`, `convertMinMonths`, `convertWhen`.
  - The order of steps is the same as the design sim's `rival.ts`.
- **`fights/rivalFights.ts`** takes the fight profile:
  - `attackFrom`, `noSlow`, `weakAt` (−1 = only strikes back), `maxFighters` (tiers 1–2: no cap, as decided).
  - War chest: `chestRatio` (ceil(ratio × your lowest free count), capped by `matchMax`) and `chestAfterHit` (at least 5 for 3 months after you attacked it).
  - `dismissAbove`.
- **New game takes a tier** (`newGame({ tier })`, default `rank.startTier`; stored as `state.rivalTier`). The first mover starts with that tier's `firstMoverStartCash`. `ruleBasedTurn(state, who, data, tier)`: the rival plays its tier, any other rule-based family tier 1.
- **Same rules for the rival in every tier:** every move still goes through the checked actions; tiers only change habits.
- **Validator** (`src/data/validateTierHabits.ts`):
  - Every eco / fight / posture key must be known, with allowed values.
  - `firstMoverStartCash` ≤ `start.cash`.
  - `patience` must be 0 (not implemented). `saveBlocksBuy` only acts while `patience` > 0, as in the design sim, so it has no effect in v14.
- **Rank** (`src/engine/rank.ts`, pure): win +1 (an early win too), any loss −1, draw no change, kept inside 1–6.

## Screens
- **Rank storage:** `src/ui/rankStorage.ts`, localStorage with a fallback to the start tier if storage fails. It is moved once, at the moment a game ends; an abandoned game changes nothing.
- **Title:** "Rival rank N of 6", that tier's starting amounts and "Going first costs ¥X to keep the game fair". A grey **Reset rival rank** link at the bottom, with a confirm.
- **Coin flip:** "COIN FLIP · RIVAL RANK N OF 6", with the tier's amounts.
- **Top-bar rival box:** "Rank N of 6".
- **End screen:** "Rival rank: 2 → 3".
- **How to play:** a line about the rank.
- `docs/screens.md` has an "S4b changes" section.
- **Checked in the browser:** title with rank 5, the coin flip against tier 5 (¥9,800, "costs ¥2,200"), the top bar "Rank 5 of 6", Reset → rank 1 (storage cleared). **Not seen in the browser:** the End screen line (needs a full 18-month game; its text and the rank step are tested).

## Tests (481)
- `rivalTiers.test.ts`: profiles (tier 1 = base, tier keys, fight null), first-mover cash per tier, both reserve modes, fixed and endgame fees, minBuildIncome, max dens / venues / densFrom, buildMinMonths, emptyThenShops + buyPerMonth, convert off / tier 2's 1.5×, posture switching.
- `fights/rivalTierFights.test.ts`: attackFrom, noSlow, weakAt 4 and −1, maxFighters, chestRatio, chestAfterHit, dismissAbove false.
- `rank.test.ts`, `rankStorage.test.ts`, `rankView.test.ts`, coin flip per tier, validator keys.
- **Every tier in the full-game tests:** the auto-play test and the 100 rival games rotate tiers 1–6 by seed. They check the rule checker plus `fullGameProblems`: no locked business, no family that spent money with cash below ¥0, no rival attack on a Village/Shops block. The balance report runs the same checks in all 3,000 games. Result: 0 problems.

## Balance (`npm run balance`: per tier, player = tier-1 habits, seeds 1–500, tier's first-mover cash)
Numbers equal the design sim unless a "(sim …)" is shown. Tiers 1–2 are compared with the designer's no-cap re-run, tiers 3–6 with `docs/balance-targets-v14.json`.

| Tier | Player wins (1st / 2nd) | Fights · rival attacks · player attacks | Police raids P / R | Avg Net Worth P / R | Losses P / R |
|---|---|---|---|---|---|
| 1 | 47.8% (52.2% / 43.5%) | 0.626 · 0.296 · 0.330 | 0.002 / 0.002 | ¥271,469 (sim ¥271,460) / ¥273,602 (sim ¥273,600) | 0 / 0 |
| 2 | 14.8% (sim 14.6%) (24.3% (sim 23.9%) / 5.5%) | 0.810 · 0.340 · 0.470 | 0.004 / 0.018 | ¥260,242 (sim ¥260,234) / ¥287,146 (sim ¥287,136) | 0 / 0 |
| 3 | 19.2% (23.9% / 14.6%) | 1.876 · 1.534 · 0.342 | 0.000 / 0.064 | ¥272,286 (sim ¥272,314) / ¥299,229 (sim ¥299,174) | 0 / 0 |
| 4 | 3.2% (3.6% / 2.8%) | 1.372 · 1.090 · 0.282 | 0.000 / 0.168 | ¥258,559 / ¥320,776 (sim ¥320,739) | 0 / 0 |
| 5 | 1.0% (0.4% / 1.6%) | 0.740 · 0.204 · 0.536 | 0.000 / 0.294 | ¥255,504 / ¥336,687 (sim ¥336,686) | 0 / 0 |
| 6 | 0.4% (0.0% / 0.8%) | 0.834 · 0.216 · 0.618 | 0.000 / 0.274 | ¥254,899 (sim ¥254,898) / ¥341,216 (sim ¥341,208) | 0 / 0 |

- **Every habit count matches in all six tiers:** player wins, fights, rival and player attacks, police raids, losses. The exceptions are one game in tier 2 (14.8% vs 14.6%) and the Net Worth averages (≤ ¥55 per game, < 0.02%).
- **Rival losses (bankrupt / Trust 0 / HQ lost): 0 in every tier.** No cancelled fights, no rival attack on a Village or Shops block, 0 rule problems.

### Why the small differences (not a rival habit)
I compared every seed with the design sim (`../Simulations/v13_sim`, run read-only; nothing copied or imported).
- **The sim books an attack's Suspicion the moment the fight resolves**, before the month results (`fights.ts` resolveOne: `suspicion: fa.suspicion + suspAtt + …`). Its month end then recalculates the month's income with that higher Suspicion. So when Suspicion plus the attack goes over 70 (`shops.unsafeAboveSuspicion`), the sim **halves that family's Shops rent in the attack month itself**. The same goes for the defender's +5.
- **Our engine books fight Suspicion at the month end**, as GDD §11.3 says ("Costs at month end"). Rent is halved by **last month's** Suspicion, so it only drops the month after.
- **Evidence:**
  - In tier 2 every differing seed (13 of 500) gains exactly one or two half-rents (¥450 × the Trust effect = ¥504–527).
  - In tier 3 all 39 differing seeds have such a month. No seed differs without one, and all other seeds match to the cent.
  - The tier-2 win difference is seed 271: the player keeps ¥520 of rent in month 17 and wins by ¥478, while the sim gives the rival the win by ¥42.
  - In tier 3 our player ends ¥28 lower on average. This is a knock-on effect: the rival keeps more rent, so its later moves are a little different.
- **I changed nothing.** Our engine follows the GDD. If the sim's timing is the intended rule, it's a fight-rule change (when fight Suspicion counts for rent), not a rival change. It would move these numbers to the sim's exactly. **Designer's call.**

## Not done / notes
- The End screen's "Rival rank: 2 → 3" wasn't seen in the browser (a full game). The rank step itself is tested.
- The old mirror-match balance (varied habits, 47–53%) is gone from `npm run balance`, as decided. `balanceTest` stays in the data and types but isn't read any more.
- `designer-inbox/` stays untracked, as before.
