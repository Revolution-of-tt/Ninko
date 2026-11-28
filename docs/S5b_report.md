# S5b report: rival tiers 4–6 (Shops, attacks, late push), chip wording
*Nov 28, 2026 · data **v15** · GDD **v3.2** (§10.1 "v3.2 changes for tiers 4–6", §23 "v3.2 additions") · spec: `docs/Rival_v2_spec.md` "v15 additions"*

## Checks
- `npm test`: **523 tests pass** (509 before S5b).
- `npm run build`: passes.
- `npm run balance` against `docs/balance-targets-v15.json`: **tiers 1–2 match exactly**, and tier 2 is no longer 1 game off. **Tiers 3–6 match in every count** (wins total/first/second, fights, rival and player attacks, police raids, losses, the rival's Net Worth). The only difference is the player's average Net Worth, ¥1–30 a game (explained below; designer decision: note it). Rival losses are 0 in every tier, with 0 rule problems and 0 rival attacks on Village or Shops blocks.
- Browser (1440×860, `?seed=1`, guide on): the guide bubble sits under row 5 (row 5 ends at 736 px, the bubble starts at 759 px), Street Life shows brown Workers dots and a brown legend dot, and the rival chip read "Rival hired 2 men · its Defense +3 on every block" in month 3.

## The one known difference (tiers 3–6, player Net Worth)
| Tier | Player avg Net Worth: game | Design sim | Per game |
|---|---:|---:|---:|
| 3 | ¥272,286 | ¥272,316 | −¥30 |
| 4 | ¥252,644 | ¥252,651 | −¥7 |
| 5 | ¥249,355 | ¥249,356 | −¥1 |
| 6 | ¥248,682 | ¥248,684 | −¥2 |

**Why:** tiers 1–2 in the target file come from `hregress_nocap.ts` with `SIDE=both` (no fighter cap for either family, as in the game). Tiers 3–6 come from `hregress.ts`, where the player is the sim's default bot. That bot attacks with at most **12 fighters** (`FIGHT_PEACEFUL.maxFighters` in v14_sim `fights.ts`). In the game the player (tier-1 habits) has no cap (S4b decision). **Proof:** one temporary run of the game with the player capped at 12 matched tiers 3–6 to the yen (that change was undone right away). So the new rival habits are implemented exactly as in the sim. The sim could not be run on this Mac (its `node_modules` is for another platform). To remove the difference, re-run `hregress_nocap.ts` with `SIDE=both` for tiers 3–6 and replace those rows. `scripts/balance.report.ts` prints a "Known:" line under those tiers.

## What changed
**Data and docs**
- `data/game-data.json` = v15 (only `rivalTiers` tiers 4–6, `balanceTest.v15` and the notes changed; no number touched by hand).
- New `docs/GDD_v3.2.md` and `docs/balance-targets-v15.json`. `docs/test-plans.json` was re-copied (same content). The v15 additions are at the end of `docs/Rival_v2_spec.md`. Every older file is kept.
- CLAUDE.md now says data v15 and GDD v3.2, has the two new keys under "Key rules", and runs balance against v15. Also updated: `docs/build-plan.md` (S5b) and `docs/screens.md` ("S5b changes").

**Validator** (`src/data/validateTierHabits.ts`)
- `eco.shopsFrom` must be a whole month, 1 or more.
- `fight.late` must have `from` (a whole month). It may also have `minChance`, `minEdge`, `maxSuspicion` and `maxFighters`. Any other key is reported as unknown.

**Rival** (`src/engine/rivalProfile.ts`, `src/engine/rival.ts`)
- `shopsFrom`: from that month, `buyOrder` puts every free Shops block first. The reserve check, `buyPerMonth` and the order of the other blocks are unchanged.
- `late`: from `late.from`, its keys replace the same fight keys. The order is tier keys → posture (behind/ahead) → late, and `from` itself is never copied in. `weakAt` 99 needed no code.
- Tests (`rivalTiersV15.test.ts`, `rivalTierFights.test.ts`, `validateS4.test.ts`):
  - Shops come first from month 8 and only in tiers 4–6.
  - The reserve still blocks a purchase it can't afford.
  - Behind in month 14 gives minChance 0.6 and weakAt 4; behind in month 12 gives 0.55.
  - Ahead in month 14 gives weakAt −1, with the strike-back chance unchanged.
  - Tier 4 uses weakAt 99 all game.
  - Tiers 1–3 are unchanged in the late months.
  - In month 13 Suspicion 70 no longer stops an attack (the cap is 75); in month 12 it still does.
  - weakAt 99 attacks where a low weakAt wouldn't.

**Screens**
- Rival chip: "Rival hired 10 men · its Defense +15 on every block" (number = hires × `fights.response`). A rise without hiring: "Rival has 2 more free men · its Defense +3 on every block". With both, the Defense number counts the hires only. The ⚠ is gone.
- Guide bubble: bottom-aligned with the Key strip, right of the Key link. While it shows, the strip grows to the bubble's height (the map rows get about 10% shorter), so no tile is covered.
- Street Life: the Workers colour is `#8A5A2B` (a test checks that no customer colour is the rival vermilion).

## What v15 does to tiers 4–6 (design sim targets, v14 → v15, player = tier-1 habits)
| Tier | Player wins | Rival attacks / game | Fights / game | Rival avg Net Worth |
|---|---|---|---|---|
| 4 | 3.2% → 2.4% | 1.090 → 1.294 | 1.372 → 1.774 | ¥320,739 → ¥317,985 |
| 5 | 1.0% → 0.8% | 0.204 → 0.254 | 0.740 → 1.022 | ¥336,686 → ¥337,709 |
| 6 | 0.4% → 0.6% | 0.216 → 0.286 | 0.834 → 1.110 | ¥341,208 → ¥342,233 |

## Follow-up (designer, Nov 28)
- The tip "rivalArming" now says "Free men defend every block: the rival's and yours." (was "The rival is arming. Keep some free men at home.").
- The rival chip uses the rival colour (vermilion text on the light vermilion tint) instead of the amber warning colour. It is still text plus colour, with no ⚠.
- The ¥1–30 player Net Worth difference at tiers 3–6 is accepted (the sim targets cap the player at 12 fighters). The "Known:" line stays in the balance report.

## Balance output (`npm run balance`)
```
=== Ninkyō balance report · data v15-2026-11-28 · rival v2 · 500 games per tier (seeds 1–500) ===
Player = tier-1 rival habits (fixed); rival = the tier; a coin flip decides who moves first.

TIER 1 · Street boss (today's rival) · first mover starts with ¥10,600
Measure                         Engine    Design sim
Player wins                      47.8%         47.8%  same
  moving first                   52.2%         52.2%  same
  moving second                  43.5%         43.5%  same
Fights per game                  0.626         0.626  same
Rival attacks per game           0.296         0.296  same
Player attacks per game          0.330         0.330  same
Police raids, player             0.002         0.002  same
Police raids, rival              0.002         0.002  same
Avg Net Worth, player         ¥271,469      ¥271,469  same
Avg Net Worth, rival          ¥273,602      ¥273,602  same
Losses, player                       0             0  same
Losses, rival                        0             0  same
Rival losses: bankrupt 0 · Trust 0 0 · HQ lost 0 (must be 0)
Cancelled fights: 0 · rival attacks on Village/Shops: 0 (must be 0) · rule problems: 0

TIER 2 · Careful boss · first mover starts with ¥10,600
Measure                         Engine    Design sim
Player wins                      14.8%         14.8%  same
  moving first                   24.3%         24.3%  same
  moving second                   5.5%          5.5%  same
Fights per game                  0.810         0.810  same
Rival attacks per game           0.340         0.340  same
Player attacks per game          0.470         0.470  same
Police raids, player             0.004         0.004  same
Police raids, rival              0.018         0.018  same
Avg Net Worth, player         ¥260,242      ¥260,242  same
Avg Net Worth, rival          ¥287,146      ¥287,146  same
Losses, player                       0             0  same
Losses, rival                        0             0  same
Rival losses: bankrupt 0 · Trust 0 0 · HQ lost 0 (must be 0)
Cancelled fights: 0 · rival attacks on Village/Shops: 0 (must be 0) · rule problems: 0

TIER 3 · Rising boss · first mover starts with ¥10,600
Measure                         Engine    Design sim
Player wins                      19.2%         19.2%  same
  moving first                   23.9%         23.9%  same
  moving second                  14.6%         14.6%  same
Fights per game                  1.876         1.876  same
Rival attacks per game           1.534         1.534  same
Player attacks per game          0.342         0.342  same
Police raids, player             0.000         0.000  same
Police raids, rival              0.064         0.064  same
Avg Net Worth, player         ¥272,286      ¥272,316  DIFFERS
Avg Net Worth, rival          ¥299,229      ¥299,229  same
Losses, player                       0             0  same
Losses, rival                        0             0  same
Rival losses: bankrupt 0 · Trust 0 0 · HQ lost 0 (must be 0)
Cancelled fights: 0 · rival attacks on Village/Shops: 0 (must be 0) · rule problems: 0
Known: targets made with the sim player capped at 12 fighters (game: no cap); player Net Worth may differ by a few ¥.

TIER 4 · Hard boss · first mover starts with ¥10,200
Measure                         Engine    Design sim
Player wins                       2.4%          2.4%  same
  moving first                    2.0%          2.0%  same
  moving second                   2.8%          2.8%  same
Fights per game                  1.774         1.774  same
Rival attacks per game           1.294         1.294  same
Player attacks per game          0.480         0.480  same
Police raids, player             0.000         0.000  same
Police raids, rival              0.170         0.170  same
Avg Net Worth, player         ¥252,644      ¥252,651  DIFFERS
Avg Net Worth, rival          ¥317,985      ¥317,985  same
Losses, player                       0             0  same
Losses, rival                        0             0  same
Rival losses: bankrupt 0 · Trust 0 0 · HQ lost 0 (must be 0)
Cancelled fights: 0 · rival attacks on Village/Shops: 0 (must be 0) · rule problems: 0
Known: targets made with the sim player capped at 12 fighters (game: no cap); player Net Worth may differ by a few ¥.

TIER 5 · Veteran boss · first mover starts with ¥9,800
Measure                         Engine    Design sim
Player wins                       0.8%          0.8%  same
  moving first                    0.0%          0.0%  same
  moving second                   1.6%          1.6%  same
Fights per game                  1.022         1.022  same
Rival attacks per game           0.254         0.254  same
Player attacks per game          0.768         0.768  same
Police raids, player             0.000         0.000  same
Police raids, rival              0.318         0.318  same
Avg Net Worth, player         ¥249,355      ¥249,356  DIFFERS
Avg Net Worth, rival          ¥337,709      ¥337,709  same
Losses, player                       0             0  same
Losses, rival                        0             0  same
Rival losses: bankrupt 0 · Trust 0 0 · HQ lost 0 (must be 0)
Cancelled fights: 0 · rival attacks on Village/Shops: 0 (must be 0) · rule problems: 0
Known: targets made with the sim player capped at 12 fighters (game: no cap); player Net Worth may differ by a few ¥.

TIER 6 · Oyabun · first mover starts with ¥9,800
Measure                         Engine    Design sim
Player wins                       0.6%          0.6%  same
  moving first                    0.4%          0.4%  same
  moving second                   0.8%          0.8%  same
Fights per game                  1.110         1.110  same
Rival attacks per game           0.286         0.286  same
Player attacks per game          0.824         0.824  same
Police raids, player             0.000         0.000  same
Police raids, rival              0.254         0.254  same
Avg Net Worth, player         ¥248,682      ¥248,684  DIFFERS
Avg Net Worth, rival          ¥342,233      ¥342,233  same
Losses, player                       0             0  same
Losses, rival                        0             0  same
Rival losses: bankrupt 0 · Trust 0 0 · HQ lost 0 (must be 0)
Cancelled fights: 0 · rival attacks on Village/Shops: 0 (must be 0) · rule problems: 0
Known: targets made with the sim player capped at 12 fighters (game: no cap); player Net Worth may differ by a few ¥.
```
