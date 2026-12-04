# Ninkyō — Claude Code prompt for milestone S4b (rival v2: tiers, rank, head start per tier)
*Nov 14, 2026 · new Claude Code session in the `ninkyo-game` folder · only after S4a is committed*

Paste this, read the plan, reply OK:

```text
Read CLAUDE.md, docs/build-plan.md, docs/GDD_v3.1.md §10.1 and docs/Rival_v2_spec.md. We're on milestone S4b: rival v2. Reference implementation (read, never import): designer-inbox/S4/reference-sim-engine/rival.ts and fights.ts. Show me your plan before changing anything.

Engine:
1. The rival plays a TIER: the base rival (rival.rules, rival.v10, fights.rival) with that tier's rivalTiers.tiers[].eco / .fight keys replaced, exactly as Rival_v2_spec.md says. New habits: reserveMode "safe", fixed fee level and High fees in the last month, minBuildIncome until a month, maxDens / maxVenues / densFrom, buyZones "emptyThenShops", buyPerMonth, convert off, posture (behind / ahead by Net Worth share from month 4), and the fight keys attackFrom, noSlow, weakAt (−1 = only strikes back), chestRatio, chestAfterHit, dismissAbove false. Tier 1 must behave exactly like today's rival (existing rival tests stay green).
2. New game takes a tier (1–6). The first mover's start cash = that tier's firstMoverStartCash (turnOrder.firstMoverStartCash stays as the tier 1–3 value).
3. Same rules for the rival as for the player in every tier: it uses the same checked actions, so it can never break a rule. No hidden bonuses.

Rank (UI + storage):
4. Rival rank is stored between games (local storage): start rivalTiers.rank.startTier, +1 after a win, −1 after a loss, kept inside 1–6; no change if a game is abandoned. Title/coin-flip screen: "Rival rank N of 6", the starting amounts and "Going first costs ¥X to keep the game fair" for that tier. Rival panel: "Rival rank N of 6". End screen: "Rival rank: 2 → 3". A small "Reset rival rank" in a settings/debug place (for playtests).

Balance:
5. npm run balance, new definition (the old mirror gate no longer describes the game): for each tier, the PLAYER plays the tier-1 rival habits with fixed habits, the rival plays that tier, seeds 1–500, that tier's first-mover cash. Print player wins (total / moving first / moving second), fights per game, rival attacks per game, police raids, losses, average Net Worth, and compare with docs/balance-targets-v14.json. Target: the same numbers; if a number differs, find the habit that is implemented differently and tell me before changing anything. Also print rival losses (bankrupt / Trust 0) per tier: must be 0.
6. Keep the invariants and exploit tests running for every tier (cash never spent below 0 by a move, no locked business built, no attack on Villages/Shops by the rival).

Done when: npm test green (new tests per habit and for the rank), npm run balance matches the targets or the differences are explained, docs/build-plan.md and CLAUDE.md say "current data v14, GDD v3.1, rival v2", and docs/S4b_report.md lists what changed and the balance table. Don't change any number in data/. Commit: "S4b: rival v2 (tiers, rank)".
```
