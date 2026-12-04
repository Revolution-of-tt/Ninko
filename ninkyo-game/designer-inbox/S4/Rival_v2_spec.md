# Rival v2 — what every key in `rivalTiers` means (S4b)
*Nov 14, 2026 · data: `game-data.json` v14 › `rivalTiers` · reference code: `reference-sim-engine/rival.ts` and `fights.ts` (the design sim's engine copy; read it, don't import it) · numbers to reproduce: `balance-targets-v14.json`*

A tier = the base rival (`rival.rules`, `rival.v10`, `fights.rival`) with the keys below replaced. `fight: null` = `fights.rival` unchanged. Same game rules as the player in every tier.

## Rank
`rivalTiers.rank`: stored between games (local storage). Start `startTier`. After a win `afterWin` (+1, max = number of tiers), after a loss `afterLoss` (−1, min 1). A draw or an abandoned game: no change. The first mover's start cash = that tier's `firstMoverStartCash`.

## Early lock (applies to both families, S4a)
`unlock.ent` / `unlock.gam` (also `businesses[].availableFromMonth`): the type can't be chosen in a build or as a convert target before that month. The rival's business choice skips locked types.

## `eco` keys
| Key | Meaning |
|---|---|
| `reserveMode` | `months`: reserve = `reserveMonths` × gang members × salary (today's rule). `safe`: reserve = max(0, (1 + `reserveMonths`) × salaries − slow income), where slow income = (fees + rent + each open business's line this month ÷ this month's demand multiplier × its Slow multiplier) × the Trust effect |
| `reserveMonths` | See above. The reserve is used as today: no build / buy / convert while cash is below it, and each such move must leave cash at or above it |
| `bribeAt` | Bribes at this Suspicion (replaces rule 1's threshold) |
| `fees` | `rival` = today's rule with `feeHighAt` / `feeLowAt`; `L` / `M` / `H` = always that level |
| `endgameFees` | In the last month: High fees |
| `minBuildIncome`, `minBuildIncomeUntil` | While month ≤ `minBuildIncomeUntil`: only business types with base income ≥ `minBuildIncome` are built |
| `buildPick` | `income` = the highest-income type it can afford (today's rule) |
| `maxDens`, `maxVenues` | Most dens / venues it owns (counting ones under construction) |
| `densFrom` | No den before this month |
| `skipGamblingBelowTrust`, `buildMinMonths` | Replace rule 4's threshold and `minEarnMonthsToBuild` |
| `buyZones` | `all` = today's order. `emptyThenShops` = Empty spaces (bonus, normal, watched), then Shops; never Villages |
| `buyPerMonth` | Most blocks bought per month |
| `convert`, `convertMinGain`, `convertMinMonths`, `convertWhen` | Converts at all; the three `rival.v10` values |
| `patience`, `saveBlocksBuy`, `buyFirst` | 0 / false in every v14 tier: can be left unimplemented if the validator rejects other values |
| `posture` | From month 4, at the start of its turn: gap = (its Net Worth − yours) ÷ yours (Net Worth as shown on screen). gap ≤ −`behindAt` → the keys under `behind` replace the normal ones this month; gap ≥ `aheadAt` → the keys under `ahead`. `behind.fight` / `ahead.fight` replace fight keys |

## `fight` keys (style `rival`)
| Key | Meaning |
|---|---|
| `attackFrom`, `noSlow` | No attack before this month (and never before `fights.firstMonth`); no attack in a Slow month |
| `weakAt` | It looks for an attack when your free gang members ≤ this (−1 = never, it only strikes back). Tier 1 = 1 |
| `minChance`, `strikeBackChance` | Win chance it must reach (normal / when you attacked it last month) |
| `minSwing`, `minEdge`, `maxFighters`, `trustFloor`, `maxSuspicion`, `townTargets` | As in `fights.rival` today |
| `reserveMonths` | Months of salaries its fight spending and war-chest hiring must leave |
| `matchLowest2` | War chest follows your lowest free count over the last 2 months (else your current count) |
| `chestRatio` | War chest = ceil(`chestRatio` × that count), capped by `matchMax` |
| `baseChest` | War chest at least this, from `fights.firstMonth` |
| `chestAfterHit` | War chest at least this for 3 months after you attacked it |
| `dismissAbove` | Dismisses free gang members above its war chest after its economy turn |

## Checks
- Validator: every tier's keys are known; `firstMoverStartCash` ≤ `start.cash`; tiers numbered 1..N.
- `balance-targets-v14.json`: tier-1 habits as the player against each tier, 500 games, seeds 1–500. The game engine's own run should give the same numbers (the design sim and the game share the engine logic; a difference points to a habit implemented differently).
