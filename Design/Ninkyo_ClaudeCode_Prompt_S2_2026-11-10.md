# Ninkyō — Claude Code prompt for milestone S2 (rival fights + balance)
*Nov 10, 2026 · new Claude Code session in the `ninkyo-game` folder · only after S1 is committed*

Paste this, read the plan, reply OK:

```text
Read CLAUDE.md and docs/build-plan.md. We're on milestone S2: the rival's fight behaviour and the balance check with fights on (GDD v3.0 §10 "Stage 2 fight behavior", §11.6, data fights.rival). Show me your plan before changing anything.

1. Rival fight step, in the rival's turn after it staffs ready businesses and before its economy moves (same order whether it moves first or second):
   a. Strike back: if you raided it last month (not cancelled), raid your best target if it can reach fights.rival.strikeBackChance.
   b. Otherwise, if your free gang members ≤ fights.rival.weakAt: raid your best target if it can reach fights.rival.minChance.
   c. "Best target": your valid targets (no Village/Shops unless fights.rival.townTargets); skip any whose gap swing < minSwing, where gap swing = loot (this month's line) + min(closeMonths, months left) × (its Normal-demand line + for Shops the +5% it gives your businesses). For each, try the fewest attackers that reach the needed chance and up to 3 more; expected gain = chance × swing; cost = fighters × prepCost + new hires × recruitCost + expected own losses × recruitCost + Trust lost × (0.4% of its income subtotal × months left); keep the plan with the biggest (gain − minEdge × cost) if it is > 0. Hire missing fighters only if its cash after prep and hires stays ≥ reserveMonths × salaries (incl. the new hires). Skip if its Trust after the fight would be < trustFloor, or if its Suspicion + suspAttStep × fights it started is > maxSuspicion.
   d. War chest: from fights.firstMonth, target = min(your free gang members at the end of each of the last 2 months), capped at matchMax, never below baseChest (0 before firstMonth). Hire up to it (and up to any ordered fighters) while keeping its reserve, and keep them free during its economy moves (reserved like ordered fighters).
   e. After its economy moves: if fights.rival.dismissAbove, dismiss free gang members above max(war chest, ordered fighters).
   f. The rival re-guards its unguarded Village/Shops blocks and restaffs businesses that lost staff (not while closed) at the start of its turn.
   Tests for each (hand-made towns), incl.: the rival doesn't raid if you have 2 free; it strikes back the month after you hit it; "hire 5, rival matches, dismiss" doesn't make it pay for 5 for more than about a month; it never raids a Village.

2. Balance: extend npm run balance (varied habits, 2,000 games, both families use the rival rules incl. fights) to print, next to the designer's numbers (Sim Report v11.1): first mover % (pass 47–53%, design 50.5%), fights per game (pass 2.5–3.5, design 2.96), police raids per family (≤ 0.6, design 0.39), bankruptcies (≤ 1%, design 0%), fights in months 13–18 (info, 34%), raid targets by type (info, mostly venues and dens), Empty spaces 90% owned month (info, ~13.5). Keep the identical-bot line (info). If a pass line fails, stop and report with your best guess why; don't change numbers.

3. Auto-play 100 × 18 months with the rival fighting and random player fights: 0 rule problems.

4. Finish: npm test + npm run build pass; update docs/Stage2_DoD_report.md and docs/build-plan.md (S2 result). Commit: "S2: rival fights + balance with fights". Tell me in plain words what the rival now does and the balance numbers.
```

**When it's done:**
- `npm run balance` should show the first mover at 47–53% and about 3 fights per game.
- If the engine's numbers differ a lot from the design sims (for example 5+ fights per game), bring the report to the design chat before S3.
