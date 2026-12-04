# Ninkyō — Claude Code prompt for milestone S5c (grey blocks, rival placement, stall screens)
*Nov 28, 2026 · new Claude Code session in `ninkyo-game` · files in `designer-inbox/S5c/` (README first) · data v15 → v16, GDD v3.2 → v3.3*

Paste this, read the plan, reply OK:

```text
Read CLAUDE.md, docs/build-plan.md and designer-inbox/S5c/README.md, then designer-inbox/S5c/S5c_spec.md and GDD_v3.3.md ("What changed in v3.3", §5, §6.4, §10.1, §12, §23 "v3.3 additions"). We're on milestone S5c. Show me your plan before changing anything and wait for my OK.

Data first:
1. Copy the inbox files where the README says (data v16, GDD v3.3, docs/S5c_spec.md, docs/balance-targets-v16.json, test-plans). Keep every older file. Types + validator for greyBonus (zone code of a grey block → business id → multiplier ≥ 1) and rivalTiers eco.placeAware (boolean). Update CLAUDE.md (data v16, GDD v3.3, the grey-block rule and placeAware under "Key rules", balance against v16).

Engine (pure, tested), exactly as S5c_spec.md §2–3:
2. Grey-block bonus in income (and everything that uses it: payday, loot, estimates). Largest multiplier counts, no stacking. Test: greyBonus missing = exactly v15; docs/test-plans.json still 0.000%.
3. Rival eco.placeAware: build step picks (space × business) by block-based net income, stable order, minBuildIncome on that income; convert compares the same net values. Tests for the order, the minBuildIncome case and the convert case.
4. npm run balance against docs/balance-targets-v16.json: all six tiers should match exactly (player = tier-1 habits incl. placeAware, no fighter cap in any tier; the ¥1–30 "Known" line goes). Rival losses 0. If anything differs, find why and tell me before changing anything.

Screens (S5c_spec.md §4): grey-block badges on tiles and the "?" tips; "about ¥X a month" with the grey bonus + "×1.2 Port" tag; stall row "Cheap now, upgrade later: converting costs only +¥125" (from the data); guide step 3 stall hint; the month-10 stall tip; Month Report "×1.2 port"; How to play lines. Text in the usual editable files (guide.ts, howToPlay.ts).

Done when: npm test and npm run build green, balance matches v16 (or every difference explained), docs/screens.md "S5c changes", docs/S5c_report.md with what changed and the balance table, checked in the browser with ?seed=1 and ?tier=6. No number in data/ changed by you. Commit: "S5c: grey-block bonus, rival placement, stall screens".
```
