# S6a spec — Takeover (from month 13) + the Olympic contract
*Dec 1, 2026 · data v17 · GDD v3.4 ("What changed in v3.4", §6.8, §8, §10.1, §11.8, §12, §22, §23 "v3.4 additions") · tested in `Simulations/v15_sim` (Exploration Checkpoint 9). Reference (read only, never import): `reference-sim-engine/fights.ts` (`takeoverRule`, `takeoverApplies`, `swingTakeover`, Takeover block in `resolveOne`, `noTakeover`), `opps.ts` (offers, contracts, `oppTurn`), `rival.ts` (`reserve` saving, `oppTurn` call), `income.ts`, `resolveMonth.ts`, `state.ts` (contract pay, contracts left, Net Worth), `hregress_v17.ts` (how the targets were made).*

## 1. Data v17
- New `takeover`: `{ fromMonth: 13, targets: "business", rivalFromTier: 5, rule }`.
- New `opportunities`: `[{ id: "olympic", name: "Olympic construction contract", announceMonth: 11, month: 13, cost: 20000, perMonth: 6000, lastMonth: 18 }]`.
- New `opportunityRules`: `{ rivalSavesFromTier: 5, rivalSaveMonths: 2, rule }`.
- Everything else is v16 (incl. test-plans content). Types + validator for the three sections (months 1–18, cost/perMonth > 0, tiers 1–6). With all three missing, everything must be exactly v16 (keep a test).

## 2. Rule: Takeover (engine)
- A fight order gets `takeover: boolean`. It can be true only if `month >= takeover.fromMonth` and the target is an **open business** (not Village/Shops).
- If the fight is **won** and the order is a takeover:
  - The block's `owner` becomes the attacker; the business stays (same type, same `startedMonth`).
  - Land: the block's book value moves from the defender's land value to the attacker's (if the defender bought it this month, move it in `landBought` instead). Business value: −70% build cost for the defender, +70% for the attacker.
  - The business is **closed for the current month only** (pays neither family this month; from next month it earns for the attacker). The defender keeps the income already paid this month for it (`keptIncome`, as for a sale).
  - **Staff:** set it staffed if the attacker has enough free gang members after the fight's losses; otherwise "Ready · needs N" (staffed false). The defender's staff on it are simply no longer working (they become free).
  - Loot: the attacker gets the target's line from this month's payday, exactly as today. Suspicion, Trust, losses: exactly as today.
  - No 2-payday closure.
- If the fight is lost, or the order is not a takeover: exactly as today.
- Fight record: `takeover: true` when it happened (for banners and reports).

## 3. Rule: the Olympic contract (engine)
- A family may take an offer in its `month` only, once, if cash ≥ `cost`: cash −cost (counts as spent).
- It then pays `perMonth` at every payday from `month + 1` to `lastMonth`, added to income **after** the Trust effect (demand and Trust don't change it). Loot never includes it.
- **Net Worth** = today's Net Worth + the payments still to come (at purchase: perMonth × (lastMonth − month)).
- The family state keeps its contracts (id, perMonth, from, to).

## 4. Rival habits
- **Takeover:** when `tier >= takeover.rivalFromTier` and the target qualifies, the rival always orders `takeover: true` and values the attack with the takeover gain instead of the closure gain. Takeover gain (as `swingTakeover`, L = 18 − this month): this month's loot + 70% × build cost × 2 + the business's Normal-demand monthly line × L × 2 (the defender loses it, the attacker gains it) − its staff × salary × L + the block's book value × 2. Its usual attack test applies unchanged (win chance, gain ≥ edge × cost, Trust, Suspicion, no Slow month, late push). Below that tier: exactly today (close only).
- **Offer:** at the start of its turn (after staffing and its fight step, before its economy moves), in the offer's month, the rival takes it if `perMonth × (lastMonth − month) > cost` and its cash in hand ≥ cost (no reserve check). From `opportunityRules.rivalSavesFromTier`: in the `rivalSaveMonths` months before the offer's month, its reserve is raised by the offer's cost (it builds/buys less to save).
- The rival never sells to raise the cash.

## 5. Screens
As GDD §23 "v3.4 additions": Fight panel Take it / Just close it (from month 13, business targets; grey line before), win and loss banners, rival replay chip, "Taken · opens month N" tile, Street Report offer card from month 11 and the Take contract button in month 13 (with result preview incl. Net Worth +¥10,000; disabled "Need ¥20,000 in cash"), Month Report contract line, Property tab contract, the two one-time tips, two How to play lines. Every number from the data. Text in the usual editable files.

## 6. Balance
`docs/balance-targets-v17.json` (`hregress_v17.ts`, export v17, seeds 1–500, attacker-income sim fix on):
- Player = tier-1 habits (as v16) + **never takes over** (tier 1 < rivalFromTier) + takes the offer only from cash in hand (no saving).
- Rival = tier N with the habits above.
- **All six tiers should match exactly**, incl. the new columns takeoversPlayer/Rival and offerPlayer/Rival.
- Expect: tier 1 48.4% → 47.8%, tier 6 2.4% → 2.0%; rival takeovers 0.25 (tier 5) and 0.32 (tier 6) a game; bankruptcies 0.
