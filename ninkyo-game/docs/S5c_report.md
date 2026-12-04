# S5c report: grey-block bonus, rival placement, stall screens
*Nov 28, 2026 · data **v16** · GDD **v3.3** ("What changed in v3.3", §5, §6.4, §10.1, §12, §23 "v3.3 additions") · spec: `docs/S5c_spec.md`*

## Update (Nov 28): balance targets v16.1, all six tiers exact
- **Designer decision:** keep the game's rule. The rival's behind/ahead check uses Net Worth as the top bar shows it, including land bought this month. The designer fixed the sim instead (`simFixPostureNW`) and sent `docs/balance-targets-v16.1.json`. Only tiers 5–6 change, because of seed 418. `docs/balance-targets-v16.json` is kept.
- `npm run balance` now reads v16.1: **every number matches the design sim in all six tiers**. Rival losses 0, 0 rule problems, 0 cancelled fights, 0 rival attacks on Village or Shops blocks. The game's code is unchanged.
- **Stall line under the row:** kept (designer OK).

The sections below are the first S5c run against v16, kept as found.

## Checks
- `npm test`: **551 tests pass** (523 before S5c).
- `npm run build`: passes.
- `npm run balance` against `docs/balance-targets-v16.json`: **tiers 1–4 match exactly** (every number). **Tiers 5–6: one game in 500 differs** (seed 418 in both tiers). That changes 2 Net Worth averages at tier 5 (by ¥11 and ¥13 a game) and 6 numbers at tier 6. The cause is explained below and is an **open question for the designer**. Rival losses are 0 in every tier, with 0 rule problems, 0 cancelled fights and 0 rival attacks on Village or Shops blocks.
- **Player bot:** the v16 targets assume the balance player plays tier-1 habits **including tier 1's `eco` keys** (so `placeAware` is on) with **no fighter cap in any tier**. The game's bot already did this: it plays `tierProfile(data, 1)`, which takes tier 1's `eco` keys, and its fight profile has `maxFighters` = no limit. So the player bot did not need a change. `scripts/balance.report.ts` now checks both before it runs and stops if either is wrong. The old "Known:" line about a 12-fighter cap is gone.
- Browser (production build, `?seed=1&tier=6`, guide on): "Rival rank 6 of 6" on the Title and coin flip. Badges on the map: "×1.5 stall" next to the Factory, "×1.2 bar" next to the Port, "×1.2 restaurant" next to the Offices. The Port's "?" says "Customers: Sailors · bars next door earn ×1.2". On G2 (next to the Port) the Bar row reads ¥1,920/mo with a "×1.2 Port" tag; ¥1,600 elsewhere. The stall row shows "Cheap now, upgrade later: converting costs only +¥125". After building a bar and buying a second space with ¥3,315 left, the guide added "Put a stall here for now. Upgrade it later for +¥125." and outlined that space. The month 2 Month Report showed "Bar (G2) · Normal ×1 · ×1.2 port · ¥1,920". No console errors.

## Balance (500 games per tier, seeds 1–500, player = tier-1 habits incl. placeAware, no cap)
| Tier | Player wins (first / second) | Fights | Rival attacks | Player attacks | Police raids P / R | Avg NW player | Avg NW rival | Losses P / R |
|---|---|---:|---:|---:|---|---:|---:|---|
| 1 | 48.4% (53.8 / 43.1) | 0.818 | 0.392 | 0.426 | 0.004 / 0.004 | ¥278,879 | ¥280,006 | 0 / 0 |
| 2 | 20.6% (32.4 / 9.1) | 0.962 | 0.440 | 0.522 | 0.006 / 0.030 | ¥267,907 | ¥293,716 | 0 / 0 |
| 3 | 27.4% (30.4 / 24.5) | 1.846 | 1.494 | 0.352 | 0.000 / 0.074 | ¥280,919 | ¥302,139 | 0 / 0 |
| 4 | 7.8% (8.5 / 7.1) | 1.776 | 1.320 | 0.456 | 0.002 / 0.206 | ¥260,769 | ¥319,340 | 0 / 0 |
| 5 | 3.2% (2.4 / 4.0) | 1.008 | 0.322 | 0.686 | 0.000 / 0.310 | ¥259,159 *(sim ¥259,170)* | ¥337,437 *(sim ¥337,424)* | 0 / 0 |
| 6 | 2.4% (2.0 / 2.8) | 1.120 *(sim 1.122)* | 0.346 *(sim 0.344)* | 0.774 *(sim 0.778)* | 0.000 / 0.262 *(sim 0.264)* | ¥257,549 *(sim ¥257,538)* | ¥343,450 *(sim ¥343,469)* | 0 / 0 |

Every number without a *(sim …)* note is exactly the design sim's. Win rates match in every tier.

## The one difference (tiers 5–6, seed 418): posture counts this month's land
**What happens.** Seed 418, month 13. You move first and buy 6 Empty spaces that month. Then the rival (tier 5 or 6) checks whether it is behind or ahead (§10.1, from month 4).
- **Game:** your Net Worth includes the 6 spaces you just bought, as the top bar shows it. The rival is 0.9% behind you, which is neither behind nor ahead, so it plays its normal habits.
- **Sim:** a family's land value only takes in land bought this month at the month end (`resolveMonth.ts`: `landValue × growth + thisMonth.landBought`), and the posture check (`rival.ts` `nwOf`) reads that value mid-month. So it leaves out what you just paid for the spaces, about ¥15,700, and sees itself 6.5% ahead. "Ahead" means it only strikes back.

The two games split there, and that one game changes the averages. Every other game in tiers 1–6 is identical in both engines.

**Proof.** Both engines were played game by game (seeds 1–500) for tiers 5 and 6: only seed 418 differs. One temporary run with the game's posture check changed to the sim's way (leave out land bought this month) matched **all six tiers exactly, every number**. That change was undone right away. So the grey bonus and `placeAware` are implemented exactly as in the sim. Tiers 1–4 don't use posture, which is why they were already exact.

**Question for you (nothing changed):** which one is the rule? *(Answered: (a), see the update at the top.)*
- **(a) Keep the game (recommended):** "behind/ahead of yours" uses Net Worth as the top bar shows it, including land bought this month. Fix the sim (count `thisMonth.landBought` in `nwOf`) and re-export the v16 targets for tiers 5–6.
- **(b) Match the sim:** the posture check leaves out land bought this month. That's a 3-line change in `src/engine/rivalProfile.ts`, and the balance then matches v16 exactly.

It only matters when the player moves first and buys a lot in the month the rival checks. It changed 1 game in 1,000.

## What changed
**Data and docs**
- `data/game-data.json` = v16 (`greyBonus`, `greyBonusRule`, `placeAware: true` in every tier's `eco`, `balanceTest.v16` note). No number touched by hand.
- New `docs/GDD_v3.3.md`, `docs/S5c_spec.md` and `docs/balance-targets-v16.json`. `docs/test-plans.json` was re-copied (same content). Every older file is kept.
- CLAUDE.md: data v16, GDD v3.3, the grey-block rule and `placeAware` under "Key rules", balance against v16. Also updated: `docs/build-plan.md` (S5c) and `docs/screens.md` ("S5c changes").

**Validator** (`src/data/validateGrey.ts`, `validateTierHabits.ts`)
- `greyBonus` is optional. Each key must be a zone code, then a business id, then a multiplier of 1 or more; anything else is named.
- `eco.placeAware` must be true or false.

**Grey-block bonus** (`src/engine/greyBonus.ts`, `income.ts`)
- `greyBonusFor` takes the largest multiplier among matching grey blocks that share a side, with no stacking. Without `greyBonus` it is ×1.
- It's used in `monthIncome` (base × grey, then demand, ×1.3, Shops and Trust as before), so payday, loot, the rival's reserve and its attack estimates all include it. `earningsEstimate` includes it too, which covers "about ¥X", payback and the previews. Each business line also records `greyMultiplier` and `greyZone` for the Month Report.
- Tests (`greyBonus.test.ts`):
  - the three bonuses, and only for the listed type when sharing a side (diagonal doesn't count);
  - it multiplies with ×1.3, Shops, demand and Trust;
  - the largest multiplier wins;
  - the estimate and the loot line include it;
  - `greyBonus` missing gives exactly the v15 amounts.
- The scripted plans (`docs/test-plans.json`) are still 0.000% off.

**Rival placement** (`src/engine/rivalPlacement.ts`, `rival.ts`, `rivalProfile.ts`)
- `placeNet` = base × grey × 1.3 if bonus space − salaries. `placements` lists every pair (space × business), drops pairs whose income is below `minBuildIncome`, and stable-sorts them by net.
- `tryBuild` with `placeAware` uses the usual choices without the `minBuildIncome` filter, applies the minimum on the block-based income while it lasts (`minBuildIncomeUntil`), and takes the first pair it can afford that keeps its reserve.
- `tryConvert` with `placeAware` compares nets. Off gives v15.
- Tests (`rivalPlacement.test.ts`):
  - the net formula;
  - the order, including ties (space order, then business order);
  - a bar goes next to the Port instead of on the first space (with `placeAware` off it goes on the first space);
  - `minBuildIncome` 550 lets a Factory stall (¥600) through but not a plain one (¥400), while v15 lets neither through, and after `minBuildIncomeUntil` there's no minimum;
  - a Factory stall (net ¥500) is not converted into a restaurant (net ¥800 < 2×), while v15 converts it (base ¥900 ≥ 2 × ¥400).

**Screens** (details in `docs/screens.md` "S5c changes")
- New file `src/ui/view/greyView.ts` (wording to edit freely) for the tile badges, the grey "?" tip, the panel badges, the "×1.2 Port" row tag, the "×1.2 port" Month Report note and the stall row line (+¥125 = `converting.demolishFeeShareOfOldBuildCost` × the stall's build cost).
- `guide.ts` has the stall hint (`stallHint`) and the late-stall tip (`stallsLate`, settings `stallsTipFrom` 10 and `stallsTipCount` 2). `howToPlay.ts` has the grey-block line (built from the data) and the stall wording.
- **One choice I made:** the spec only says to replace the payback line, which lives in the row's hover. I also show the stall line as a small visible line under the stall row, because nobody reads hovers (S5a). Designer: keep it.
- Tests: `greyView.test.ts` (9 tests) and an updated `ownBlockView.test.ts` (the stall row no longer shows a payback).
