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


# Rival v2 spec — v15 additions (append to docs/Rival_v2_spec.md)
*Nov 28, 2026 · data v15 · GDD v3.2 §10.1 · tested in `Simulations/v14_sim` (Exploration Checkpoint 7). Reference code: `designer-inbox/S5b/reference-sim-engine/rival.ts` and `fights.ts` (look for `shopsFrom` and `late`).*

v15 only changes `rivalTiers.tiers[3..5]` (tiers 4–6). Tiers 1–3 and every other section of game-data.json are byte-for-byte the v14 values.

## New keys
| Key | Where | Meaning (exactly as the sim does it) |
|---|---|---|
| `eco.shopsFrom` (8) | rival buy step | From month `shopsFrom` on, every free **Shops** block comes **before every other block** in the rival's buying order (sim: `buyOrder` returns −1 for Shops). Everything else about buying is unchanged: same reserve check after the purchase and its hires, same `buyPerMonth` limit, same order among the other blocks. Before that month the tier's `buyZones` order applies as in v14. |
| `fight.weakAt` = 99 | rival attack check | Already supported: "attack when you have ≤ 99 free" = whenever the usual test passes. No new code. |
| `fight.late` `{ from: 13, minChance: 0.6, minEdge: 0.7, maxSuspicion: 75, maxFighters: 30 }` | rival fight step | From month `late.from` on, the keys inside `late` **replace** the same fight keys for that month. Order of overrides: tier fight keys → posture (behind/ahead) → **late**. So in months 13–18 `minChance` is 0.6 even when the rival is behind (posture says 0.55); posture's `weakAt` (behind 4, ahead −1) still applies because `late` has no `weakAt`. `from` itself is not a fight key. |

## Behaviour check
- Tier 4 has no posture: `weakAt` 99 all game.
- Tiers 5–6: normal months `weakAt` 99; behind → 4 (and 55%, or 60% from month 13); ahead → −1 (only strikes back).
- The strike-back chance (`strikeBackChance`, 45%) is not in `late` and doesn't change.

## Balance targets
`docs/balance-targets-v15.json` (from `hregress.ts` with export v15, seeds 1–500, player = tier-1 habits). They were made with the sim fix `simFixAttackerIncome` (an attack's Suspicion never cuts this month's payday, as the game already does), so **all six tiers should now match exactly**, including tier 2, which in S4b differed by 1 game in 500 because of that sim bug.
