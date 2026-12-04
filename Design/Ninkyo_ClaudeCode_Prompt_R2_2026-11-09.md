# Ninkyō — Claude Code prompt for milestone R2 (v2.2 rules)
*Nov 9, 2026 · for a new Claude Code session in the `ninkyo-game` folder*

**Before you paste:** the designer files are already waiting in `ninkyo-game/designer-inbox/R2/` (new files only, nothing in the game was changed):
- `game-data.json` (v10)
- `test-plans.json` (18 months)
- `GDD_v2.2.md`
- `Stage1_Definition_of_Done.md` (v5)
- `CLAUDE.md` (new version)
- `README.md` (what goes where)

**How to use:**
1. Paste the prompt below.
2. Read Claude Code's plan and reply **OK** (or change it).
3. Expect it to work in steps. It should stop for your OK after the plan and again after the engine part, before the screens.

```text
Milestone R2: build the v2.2 rules (designer decisions of Nov 9, 2026). Read everything first, then show me your plan and wait for my OK before changing anything.

1. Move the designer files into place (they are new versions; git keeps the old ones):
   - designer-inbox/R2/CLAUDE.md → CLAUDE.md (then re-read it: it is the new rulebook for you)
   - designer-inbox/R2/game-data.json → data/game-data.json (v10)
   - designer-inbox/R2/test-plans.json → docs/test-plans.json (18-month plans)
   - designer-inbox/R2/GDD_v2.2.md → docs/GDD_v2.2.md (keep GDD_v2.1.md as history)
   - designer-inbox/R2/Stage1_Definition_of_Done.md → docs/Stage1_Definition_of_Done.md (v5)
   Then delete the empty designer-inbox folder. Read docs/GDD_v2.2.md fully, especially "What changed in v2.2", §6.1, §6.5–6.7, §8, §10, §14.1, §22 and §23.

2. Data (src/data): types + validator for the new sections: selling, converting, staffing, netWorth, rival.v10, balanceTest. The game length comes from game.months (18). Empty space guards are now 0 in town.zones (that alone gives "no guard on empty land": don't add a separate flag).

3. Engine (src/engine), rule by rule, each with tests:
   a. Land boom with selling: keep one counter of NET blocks bought (a buy +1, a sale -1); price factor = (1 + land.priceRisePerBlockSold) ^ net. This is exactly "a sale undoes one purchase's boom".
   b. Land value per block: store each bought block's book value (price paid, x(1 + land.valueGrowthPerMonth) every month after the month it was bought), so a sale removes exactly that block's value. Family land value stays the sum (HQ + starting Village blocks + bought blocks).
   c. Sell action (selling): owned Empty spaces only, with or without a business. Order: first apply the market drop (net counter -1), then sale price = that block's current price (incl. bonus x1.5 / watched x0.7) x (1 - selling.agentFee). A business on it is lost (70% value out of business value). Guards and staff become free. Allowed in the month it was bought (then remove it from this month's land bought). Income already paid this month for that business is KEPT (add a "kept income" amount to this month's payday so a later payday recalculation never takes it back).
   d. Convert action (converting): any business into a different type. Pay converting.demolishFeeShareOfOldBuildCost x OLD build cost + NEW build cost. Old business value out, new one's 70% in, Trust on build of the new one applies. The new business starts building at month + converting.demolishMonths (it opens at that + its buildMonths). Kept income as in (c). Relax the "business started in the future" invariant by demolishMonths.
   e. Staffing (staffing.onOpening): a business has a "staffed" flag. Building hires nobody. Open = build time passed AND staffed. Not staffed: no income, no Suspicion, no monthly Trust, can't be raided, still counts in Net Worth, needs only the zone guards (Empty space = 0). Staff action: assign its gang members, hiring the missing ones (hireMissing like buy/build); it pays this month's income at once (payday recalculation). Building a Street stall (opens the same month) staffs it in the same move.
   f. Net Worth (netWorth.emptySpaces = "saleValue"): ONE function used everywhere (top bar, Month Report, End screen, winner, balance): cash + book land value + business value, with every owned bought Empty space counted at current price x (1 - agentFee) instead of its book value (no market drop). Village, Shops and HQ stay at book value.
   g. Rival (rival.rules + rival.v10), order each step: (1) staff every ready business it can afford (free action, before the list); (2) bribe rule; (3) reserve rule; (4) build the best affordable business that would still earn for at least rival.v10.minEarnMonthsToBuild months (months - opening month + 1 >= that), skipping gambling dens when rule 4 says so; (5) buy; (6) only if nothing was bought: convert its lowest-earning READY business into the best affordable type that earns at least convertMinIncomeGain x its income and would earn at least convertMinEarnMonths months (counting demolishMonths), keeping the reserve; (7) fees: High at Trust >= rule 6 threshold (95), Low at Trust <= rule 7 threshold (80). Converting counts as an action. The rival never sells and never dismisses.
   h. Raids: only open (staffed) businesses (already the rule); the block stays owned with no guard needed.

4. Tests (all must pass):
   - Scripted plans (docs/test-plans.json, 18 months): solo economy, expected demand, normal test town, auto-hire, and at the start of each month before the plan's moves STAFF every ready business (hireMissing). Compare cash, Net Worth (sale value), Trust, Suspicion and gang members every month within 1%, and expected.raid with whether a raid happened. Finals: Honest 178,523 · Greedy 166,313 (data testAnchors). Expected raids: Honest month 15 (entertainment venue); Greedy months 15 and 18 (gambling dens).
   - Rule tests: buy then sell straight back = lose exactly the agent fee; buying 4 spaces and selling them all back never gains cash; selling after the other family bought = small gain; selling a block with a business = land price only, business value out, staff free; converting there and back in one month never gains cash; a bar under staffOnOpen hires nobody, earns nothing until staffed, then earns at once; kept income survives a later fee change; Net Worth never rises from a sale by itself.
   - Auto-play (src/autoPlay.test.ts): add random Sell, Convert and Staff moves; 100 games x 18 months, 0 rule problems.
   - Rival tests: one test per new rival rule.

5. Balance report (scripts/balance.report.ts, npm run balance), using balanceTest from the data file:
   - Main number = VARIED HABITS: in each mirror-match game each family plays the rival rules with its own cash reserve (rule 2 threshold + a uniform value in [-reserveSpreadMonths, +reserveSpreadMonths]) and bribe threshold (rule 1 threshold + a whole number in [-bribeSpread, +bribeSpread]), drawn from a seeded generator per game. 2,000 games. Pass: first mover wins 47-53%.
   - Also print: identical bots first-mover % (INFO ONLY: the designer's sims found a cliff, 31% at 11,200 vs 71% at 11,250), the average month the town is 90% owned, the month it is full and in how many games, dens / venues / converts per family, games with a loss.
   - Designer's simulation results to compare (same rules, my engine copy): varied habits 50.0% (2,000 games, expect +/-3% because your random draws differ); 90% owned by month 13.9; full at month 16.4 in 86% of games; 0 losses; identical bots 31.7%.
   - If the varied-habits number is outside 47-53%, report it and stop. Don't change numbers yourself.

6. Screens (docs/GDD_v2.2.md §23; update docs/screens.md to match): 18 months everywhere; coin flip text (11,150 vs 12,000, "Going first costs ¥850"); Street Report "Ready to open" line with Staff buttons; tile states "Ready · needs N" and own empty space "Sell ¥X"; Block panel Sell / Staff / Convert to… (with costs and opening month shown before confirming, like Build); Gang tab note; Property tab "Waiting for staff"; Month Report "Land boom: your empty spaces +¥X" plus Sold / Converted lines; payday warning adds "or sell land"; End screen chart over 18 months. UI shows numbers from the engine only.

7. Finish: update docs/Stage1_DoD_report.md (tick only what you checked, playtest target now 40 minutes, add to the playtest sheet: do players notice "Ready to open"? do they sell or convert? does the second half stay interesting?). Add an R2 section to docs/build-plan.md. npm test + npm run build must pass. Commit: "R2: v2.2 rules (18 months, sell, convert, staff on opening)". Then tell me in plain words what changed, the balance report numbers, and how I can try each new thing in the browser.

Work in this order and stop for my OK after step 5 (engine + tests + balance), before the screens.
```

**What to check when it's done:**
- `npm run balance` prints a varied-habits first-mover rate between 47% and 53%.
- `npm test` is green, including the 18-month scripted plans.
- In the browser (`npm run dev`):
  - A business shows "Ready · needs N" and earns only after you press Staff.
  - Selling an empty space shows "price − 3%", and prices on other tiles drop back one step afterwards.
  - Converting a stall to a bar opens it 2 months later.
  - Net Worth goes up when the rival buys land.

If the balance number is outside 47–53%, bring the report to the design chat. Don't tune it in Claude Code.
