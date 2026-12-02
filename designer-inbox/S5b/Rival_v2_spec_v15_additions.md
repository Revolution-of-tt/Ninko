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
