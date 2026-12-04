# Ninkyō — Exploration Checkpoint 9: Step 5 (hidden free gang members, Takeover, late-game opportunities)
*Dec 1, 2026 · sims only, nothing in the game changed · engine `Simulations/v15_sim` (copy of v14_sim; every new switch off by default; with all off it equals `balance-targets-v16.1.json` exactly) · data `Numbers/export_v16` · FIX=1*

## Summary
- **Hidden free gang members: drop it (Parking Lot).** Hiding the number gives *fewer* fights, not more: the rival plays safe when it can't see your war chest. A bold rival attacks 3× more but loses those fights. At ±2 the low-tier rivals almost stop attacking (first-timers +14–18 points at tiers 1–3).
- **Takeover: only late, and only the top rival uses it.** Plain Takeover snowballs (a won den ≈ ¥100k+ to the gap; first-timers 42% → 1% at tier 3). No single brake fixes it (fee, downgrade, 70% chance, fair price). **From month 13, rival tiers 1–4 "just close", tiers 5–6 take** keeps tiers 1–3 exactly as today and gives the last 6 months a big decision.
- **Late-game opportunity: one shared offer in month 13** (pay ¥20,000, get ¥6,000 a month for 5 months: +¥10,000). Players save for it in months 11–12. **It does not make selling meaningful:** nobody sells for a ¥20k offer, and when the offer is big enough to force selling (¥60k), selling and saving cost more than the profit (the land you sell goes back on the market and the rival buys it). It is a *save-or-build* decision, not a sell decision.
- **Package (Takeover m13 + offer m13), 300 games per cell:** first-timers unchanged at every tier; the designer-style bot −2 to −6 at tiers 1–3, 5, 6 and +9 at tier 4; fights +0.1–0.4 a game at tiers 3–6; the month-12 leader wins about as often as today.

## 1. Hidden free gang members (`hiddenFree` {width | pct}, FightProfile `read`, `readWeak`)
Each family sees the other's free count as a range (redrawn each month, true value inside); the fight uses real Defense. 200 games per cell, ladder `ladder_step4.json`.

| Range | Tata v2S vs tier 6: win · rival attacks (rival win %) | First-timer A: tier 1 / tier 3 | Rival attacks on FT-A, tier 3 |
|---|---|---|---|
| Exact (today) | 47% · 0.56 (54%) | 68% / 42% | 2.7 |
| ±1 | 48% · 0.36 (58%) | 71% / 53% | 1.8 |
| ±2 | 47% · 0.33 (65%) | 86% / 56% | 0 |
| ±2, rival reads low end (bold) | 46% · 0.98 (43%) | 84% / 42% | 2.7 |
- Why: a range never looks "weak" (0–4 → middle 2), and uncertainty makes the attacker over-estimate Defense at low counts. Hiding does not answer GDD §19 Q20.
- Inside the Takeover package, ±1 added nothing useful (tier-6 fights vs first-timers 0.7 → 0.05; one strong style −7).

## 2. Takeover (`takeover` {from, fee, feeTo, downgrade, minChance, minType, maxType, trust, closeMonths}; FightProfile `noTakeover`; order flag `takeover`)
A won attack on an open business hands the block + business to the attacker (Village/Shops stay close-only). The attacker's surviving free men staff it at once if enough, else "Ready · needs N". Loot as today. Net Worth moves with it (land book value, 70% business value).

| Version (200 games) | FT-A: t1 / t3 / t6 | Tata: t3 / t6 | Rival takeovers/game t6 |
|---|---|---|---|
| Today | 68 / 42 / 6 | 86 / 47 | 0 |
| No brakes | 23 / 1 / 3 | 78 / 75 | 0.4–0.9 |
| Fee 50% · downgrade · 70% chance · bar max | 22–27 / 0–1 / 1–3 | 78–91 / 74–87 | ≈ same |
| Fair price to the owner (100% build) | 23 / 4 / 1 | 72 / 42 | 0.4–0.8 |
| From month 10 | 24 / 20 / 5 | 83 / 63 | 0.3 |
| From month 13 | 29 / 36 / 6 | 82 / 38 | 0.2–0.3 |
| **From month 13, tiers 1–3 close-only** | **68 / 42 / 6** | **85 / 38** | **0.2–0.3** |
- Tier 4 with Takeover: Tata 71 → 54, careful styles −10 to −20 → **tier 4 also close-only** (steep 3→4 cliff otherwise).
- Bots don't keep more men home in months 13–18 to guard against takeovers; humans will, so real games likely see fewer takeovers.

## 3. Late-game opportunities (`opportunities` [{id, month, cost, perMonth, to, devBuys}]; Profile `opp` {take, sell, save, keepCash})
Shared offers, open one month, both families may take each once. Pays perMonth from the next month to month 18; Net Worth counts payments still to come. Cash by month (tier 6): ¥1–10k up to month 13, then ¥20k (m14) → ¥60–127k (m18). Income ¥20–35k a month from month 12.

| Offer (with Takeover m13) | Who takes it | Blocks sold/game | Effect |
|---|---|---|---|
| m13 ¥20k → ¥6k×5 | strong bots ~100% (save 2 months), rival t4–6 ~95%, first-timers 2–12% | 0 | small; FT unchanged |
| m13 ¥30k → ¥9k×5 | strong ~100%, rival t1 9%, t6 81% | 0–0.9 | small |
| m11 ¥30k → ¥7k×7 | strong 85–100%, rival 1–58% | 0.3–1.7 | messes with the build-out: Tata t1 90 → 80 |
| m14 ¥60k → ¥20k×4 | strong 70–100%, rival ~0% | 1–3 | sellers lose: Tata t6 38 → 31 (rival buys the sold land: +1.2 blocks) |
| m14 ¥60k, developer buys (no market drop) | same | 1–3 | still −6 (bots judge the trade badly; it is about even) |
- **Selling stays a trap on purpose** (the sale-undoes-one-rise rule that closed the v2.3 exploits). An offer can't change that without becoming a puzzle few players can calculate.

## 4. Package check (300 games per cell, `results/step5_package_*.json/.txt`)
Takeover from month 13 (rival tiers 1–4 close-only) + offer m13 ¥20k → ¥6k×5 (rival tiers 1–3 take it only from cash; tiers 4–6 save 2 months).

| Tier | Tata v2S | strong v3 | strong z3b | strong xr2b | FT-A | FT-B | Fights/game (Tata) |
|---|---|---|---|---|---|---|---|
| 1 | 91 → 89 | 93 → 96 | 82 → 86 | 95 → 92 | 68 → 69 | 50 → 50 | 0.75 → 0.81 |
| 2 | 86 → 84 | 88 → 89 | 82 → 82 | 85 → 75 | 34 → 34 | 25 → 24 | 0.68 → 0.75 |
| 3 | 87 → 84 | 87 → 82 | 72 → 74 | 92 → 77 | 41 → 39 | 48 → 46 | 0.95 → 1.19 |
| 4 | 72 → 81 | 67 → 76 | 59 → 61 | 53 → 41 | 14 → 15 | 15 → 17 | 1.91 → 2.26 |
| 5 | 51 → 45 | 42 → 40 | 44 → 37 | 39 → 18 | 6 → 6 | 10 → 10 | 1.35 → 1.70 |
| 6 | 46 → 42 | 35 → 36 | 39 → 28 | 32 → 14 | 5 → 5 | 7 → 7 | 1.36 → 1.75 |
- ±2.8 points of luck per cell. xr2b (keeps 0 free, never attacks) is hit hardest: takeovers punish an unguarded late game — intended.
- Tier 4 gets easier for the designer style (+9): the tier-4 rival saves for the offer instead of building. Tune at the end (e.g. tier 4 takes it only from cash, like tiers 1–3).

## 5. Limits
- Bots: no late extra guarding against takeovers; a simple "save 2 months, sell the cheapest-to-lose blocks" offer rule. Humans should do better on both.
- Not tested: the offer's announcement UI, a contested offer (sealed bid), more than one offer, tiers' first-mover cash after the package.

## Files
`src/engine/fights.ts` (hiddenFree, Takeover), `src/engine/opps.ts` (new), `income.ts` / `resolveMonth.ts` / `state.ts` / `rival.ts` (contracts, `opp` profile), `scripts/hstep5.ts` (variants × ladder × tiers; `_rivalFight`, `_playerEco`, `_ftEco`, `_rivalEco`, `_rivalEcoLow`, `_lowTierNoTake`, `_closeUpTo`), `scripts/hcash.ts`, `results/step5_*.json/.txt`.
