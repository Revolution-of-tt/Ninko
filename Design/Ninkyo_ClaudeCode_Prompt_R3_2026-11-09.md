# Ninkyō — Claude Code prompt for milestone R3 (Village and Shops, v2.4)
*Nov 9, 2026 · new Claude Code session in the `ninkyo-game` folder · files are waiting in `ninkyo-game/designer-inbox/R3/`*

Paste this, read the plan, reply OK:

```text
Milestone R3: Village and Shops changes (GDD v2.4, data v12). Read everything first, then show me your plan and wait for my OK.

1. Move the designer files from designer-inbox/R3/ into place as its README says (game-data.json → data/, test-plans.json → docs/, GDD_v2.4.md → docs/ keeping GDD_v2.3.md, CLAUDE.md → root), delete designer-inbox, and re-read CLAUDE.md and GDD v2.4 ("What changed in v2.4", §5, §6.1, §6.3, §18, §22, §23 "v2.4 additions").

2. Data: types + validator for town.zones[].priceRisePerBlockSold (number for R, SHO, LOT; null for others) and the new blockEffects section.

3. Engine, each with tests:
   a. Land boom per zone: keep the one net counter (buy +1, sale −1). A free block's price = base × (1 + its zone's priceRisePerBlockSold) ^ net (× bonus / watched as before). Empty spaces 9%, Village and Shops 3%. A sale therefore undoes one step at each zone's own rate. Your three R2 selling fixes stay exactly as they are.
   b. Village effect: at month end (step 5) Suspicion change += Village blocks owned × blockEffects.villageSuspicionPerBlockPerMonth (−1), together with the businesses' Suspicion, before cooling and bribes, then clamp 0–100 as now.
   c. Shops effect: every open business's income × (1 + Shops blocks owned × blockEffects.shopsBusinessIncomeBonusPerBlock) before the Trust effect; part of payday, recalculated when a Shops block is bought.
   d. Tests: price of a Village/Shops/Empty space after N purchases; buy-then-sell of mixed types still never gains cash (re-run your R2 loop tests); a Village lowers Suspicion by 1 per month; buying a Shops block raises a stall's income by 5% at once; scripted plans (18 months) match the sheet within 1% every month: Honest final 197,245 with no raid, Greedy final 178,294 with a raid in month 16 (gambling den); auto-play 100 × 18 months: 0 rule problems.

4. npm run balance (varied habits): report next to the designer's numbers (first mover 48.9% ±3%, whole town full ~month 13, Empty spaces all owned ~month 11.8, 0 losses). Please also print the month when all Empty spaces are owned (new line). If the varied-habits number is outside 47–53%, stop and report; don't change numbers.

5. Screens (GDD v2.4 §23 "v2.4 additions"): Village and Shops lines in the Block panel and "?" tips, Police tab hint, Month Report Suspicion why-line ("−N villages") and the Shops bonus in business income lines. Update docs/screens.md.

6. Finish: npm test + npm run build pass; update docs/Stage1_DoD_report.md and docs/build-plan.md (R3 section); add to the playtest sheet: "Do players notice the Village and Shops effects?". Commit: "R3: Village and Shops (3% land boom, -1 Suspicion, +5% business income)". Tell me in plain words what changed, the balance numbers and how to see each change in the browser.

This milestone is small: you may do steps 1–6 in one go after my OK, but stop if any test or the balance check fails.
```

**When it's done:**
- `npm run balance`: the first mover should win 47–53%.
- In the browser: a Village tile's Block panel says "−1 Suspicion a month", and its price climbs slowly (3% per purchase) compared with Empty spaces (9%).
- After you buy a Shops block, your business income lines show the +5%.
