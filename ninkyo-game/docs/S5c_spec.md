# S5c spec — grey-block bonus, rival placement, stall screens
*Nov 28, 2026 · data v16 · GDD v3.3 ("What changed in v3.3", §5, §6.4, §10.1, §12, §23 "v3.3 additions") · tested in `Simulations/v14_sim` (Exploration Checkpoint 8). Reference: `reference-sim-engine/income.ts` (`greyMult`, `placeBase`) and `rival.ts` (`placeAware`, `tryBuildPlaced`, `placeNet`).*

## 1. Data v16
- New `greyBonus`: `{ "PORT": { "bar": 1.2 }, "OFF": { "rest": 1.2 }, "FAC": { "stall": 1.5 } }` (zone code → business id → multiplier) + `greyBonusRule` (text).
- Every `rivalTiers.tiers[].eco` gets `placeAware: true`.
- Everything else is v15 (incl. test-plans content).

## 2. Rule: grey-block bonus (engine)
- A business on a block that **shares a side** with a block whose zone is a key of `greyBonus`, and whose business type is listed under that key, earns **base income × that multiplier**.
- It multiplies with everything else exactly as the station/shrine bonus does: `base × grey × (bonus ×1.3) × (1 + 5% × Shops) × demand × Trust`.
- Several matching grey blocks next to it: the **largest** multiplier counts (no stacking).
- Same for both families. Applies to income, payday, loot (the target's line), earnings estimates and every "about ¥X a month".
- With `greyBonus` missing, everything must be exactly v15 (keep a test).

## 3. Rival habit: `eco.placeAware` (all tiers)
When `placeAware` is true, the rival's **build** step works like this, replacing "best business on the first space":
1. Same early exits as now (no own Empty space left after `holdUnbuilt`, saving for a bigger business).
2. `choices` = the usual allowed business list (locks, den/venue caps, `densFrom`, `buildMinMonths`, Trust rule for dens…), **but without** the `minBuildIncome` filter.
3. For every own empty Empty space (the usual order: bonus first, then not-watched) × every choice: **net = base income on that block (incl. grey-block bonus) × 1.3 if bonus space − gang members × salary**. Drop pairs where `net + gang members × salary` is below `minBuildIncome` while it applies (until `minBuildIncomeUntil`).
4. Sort pairs by net, highest first (stable sort: ties keep space order, then business order).
5. Take the first pair it can afford **and** that keeps its reserve.
- **Convert step:** when `placeAware`, "the new business earns at least `convertMinGain` × the old one" compares the same block-based **net** values (not the base incomes).
- With `placeAware` false or missing, the rival is exactly v15.

## 4. Screens
- **Tiles:** an Empty space next to a matching grey block gets a badge: "×1.2 bar", "×1.2 restaurant", "×1.5 stall" (from the data).
- **Grey-block "?" tip:** "Customers: Sailors · bars next door earn ×1.2" (Offices: Salarymen · restaurants ×1.2; Factory: Workers · stalls ×1.5).
- **Build / Convert rows:** "about ¥X a month" includes the grey bonus on that block; such a row shows a small "×1.2 Port" tag.
- **Stall row (Build):** replace "Pays back in ~N months" with **"Cheap now, upgrade later: converting costs only +¥125"**. The ¥ is `converting.demolishFeeShareOfOldBuildCost` × the stall's build cost.
- **Guide step 3:** once the step's business is built, if the player owns another empty Empty space and can't afford a bar there: "Put a stall here for now. Upgrade it later for +¥125." Optional hint, never blocks.
- **One-time tip:** from month 10, if the player owns 2+ stalls: "Stalls are a start, not an end. Convert them while there's time."
- **Month Report:** a business line with the grey bonus shows "×1.2 port" (like "×1.3 bonus").
- **How to play, Rules in full:** add "Grey blocks favour one business each: bars by the Port, restaurants by the Offices, stalls by the Factory." Change the stall wording to "a cheap start you can upgrade later".

## 5. Balance
`docs/balance-targets-v16.json` (`hregress_v16.ts`, export v16, seeds 1–500, attacker-income sim fix on):
- Player = tier-1 habits incl. `placeAware`, **no fighter cap in any tier**.
- Rival = tier N; tiers 1–2 fight by `fights.rival` with no cap.
- **All six tiers should match exactly.** This includes player Net Worth at tiers 3–6: the old ¥1–30 "Known" gap came from a player cap in the v15 targets and is gone. Remove the "Known:" line.
