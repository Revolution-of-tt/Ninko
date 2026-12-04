# Ninkyō — Exploration Checkpoint 2 (Phase 2: rival v2, adaptivity, war, fairness)
*Nov 14, 2026 · engine `Simulations/v13_sim` · data = export v13 · nothing decided, no game numbers changed · follows Checkpoint 1*

## Decisions taken into this round (Tata, Nov 13)
MVP has one difficulty (Normal) · adaptive rival is wanted (reads the player, harder when behind, safer when ahead) · everything is open to change · target: rival wins 40–60% vs experienced play, war is part of the game, not all of it.

## New playtest game (Nov 13 screenshots)
You ¥317,033 vs rival ¥221,421. Both held 10 Empty spaces. You: 4 dens, 1 venue, 3 restaurants, 2 bars, 54 men (18 free). Rival: 6 stalls, 1 restaurant, 2 bars, 1 empty space, 24 men (5 free), no venue, no den. Your cash was ¥124 / ¥84 / ¥6 in months 5–7 (near-zero reserve), about ¥10,300 spent in month 1. One police raid, month 18.
- In sims the shipped rival ends with no venue and no den in 27–40% of games, so that part is normal rival behaviour.
- **Not reproduced:** a den-heavy, attack-heavy bot. My hand-built copy takes 4.5 police raids a game and wins 9%; bots can't manage Suspicion the way you did. Human den + war play is still outside what the bots cover.

## What was built
- **Rival v2 knobs** (engine copy, off by default; gate re-checked: 49.4% / 2.95 fights): saving for a bigger business (`patience`), dens only from month N (`densFrom`), war chest scaled to the player's free men (`chestRatio`, `chestAfterHit`), and **posture** (from month 4: different habits when its Net Worth is behind / ahead by a set share).
- **Rival search** (`hrsearch.ts`): evolves the rival's ~50 habits against a panel of the strongest player bots. Best result = **"r2"** (`results/rivals.json`).
- **Exploit search** against each rival candidate (`hsearch.ts` with `RIVALBOT`), ladder table (`hladder.ts`), habit noise for players and rival (`PNOISE=1`, `RNOISE=1`), alternating first mover (`turnOrder.alternate`).

## Rival v2 "r2" in plain words
- Cash reserve: only what a Slow payday can't cover, plus 1.5 months of salaries (was a flat 2 months).
- Mid fees, High in month 18. Up to 2 venues and 1 den, dens only from month 10. Bribes at Suspicion 80. Upgrades stalls when the new business earns 2×.
- Defence: at least 2 free men; 3 for three months after being attacked; otherwise 75% of your free men, up to 3.
- Attacks: when you have ≤ 2 free men and it can reach 65%, or strikes back at 60%. Never Villages or Shops.
- **Behind by 10%:** reserve 0, dens allowed without limit, attacks when you have ≤ 4 free at 60%.
- **Ahead by 10%:** reserve 3 months, attacks only at ≤ 1 free.

## Results (player win %, 300 games per cell, players and rival with small habit noise, current head start)
"Ease" = when ahead by X%, the rival also limits itself to 1 action a month.

| Rival | First-timer models A / B / C / D | Shipped-rival clone | Careful + 3 free | Best style vs shipped (win1) | Best counter found for that rival |
|---|---|---|---|---|---|
| Shipped | 36 / 38 / 11 / 53 | 49 | 84 | 94 | ~97 |
| **r2, no ease** | 37 / 14 / 4 / 14 | 13 | 26 | 41 | **62** |
| r2, ease at +20% | 49 / 19 / 18 / 19 | 21 | 41 | 45 | 77 |
| r2, ease at +15% | 56 / 28 / 28 / 31 | 33 | 47 | 50 | 86 |
| r2, ease at +10% | 66 / 44 / 44 / 51 | 51 | 60 | 54 | **91** |

1. **r2 meets the experienced-player target.** Strong fixed styles win ~41%; the best counter-style a dedicated search could find wins 56–67% (1,000 unseen games), so the rival wins roughly 35–60%.
2. **r2 is far too hard for newcomers** (4–37%).
3. **Easing when ahead fixes newcomers but is exploitable.** At +10%, newcomers win 44–66%, but a searched counter-style wins 89–91%: it starts slowly on purpose (big reserve, no free men), lets the rival get ahead and coast, then overtakes. In-game "safer when ahead" cannot be the main tool for newcomers.
4. **The look-ahead bot** (reads the board each month) wins 86% vs "ease at +10%" (80 games, ±9).

## War
- vs r2 with ease at +10%, current fight rules: peaceful best style 54%, the same style with ~2.7 attacks a game **58%** (+5), attack-heavy styles (4–5 attacks) 22–28%. Some attacking helps, a lot loses: close to the balance asked for.
- Loosening fight rules makes war dominant: free men defending at 1.0 instead of 1.5 → the attacking style wins 70%; all costs loosened together → 87%. No fight-number change is suggested now.
- **Still weak:** the rival almost never attacks a player holding ≥ 3 free men (0.0–0.3 attacks a game). Fights mostly happen only if the player starts them.

## Fairness (who moves first)
- The cash head start is chaotic against strong play: for one counter-style, changing the first mover's cash from ¥11,150 to ¥10,800 moved its first-seat win rate from 81% to 24%. Cause: what is affordable in month 1 (a venue on a bonus space costs about ¥10,250).
- Against r2 the first seat is worth a lot (win1: 53% first / 30% second with noise).
- Alternating who moves first each month, with equal cash, does not fix it: the gap narrows for some styles and widens for others (win1 vs r2: 68% / 27%).
- Not solved this round. It is tied to the "early game too fast" note: the month-1 venue.

## Options for Tata
**A. Rival brain:** adopt r2-style habits (economy + scaled defence + behind/ahead posture) as the Normal rival. Recommended.
**B. Newcomers, with one difficulty:**
- B1 (recommended): **rival rank between games.** The game remembers your results; a win makes the rival ease later (+10% → +15% → +20% → never), a loss makes it ease sooner. First game starts at the gentlest. No menu. Sandbagging would cost whole games.
- B2: one fixed setting, e.g. ease at +15%: newcomers 28–56%, strong styles ~50%, but a player who learns the trick wins ~86%.
- B3: add Easy / Normal / Hard after all.
**C. War:** keep fight numbers; next, test a rule that makes the rival attack sometimes even when the player has free men.
**D. Fairness + early game:** next round: month-1 limits on venues/dens, lower start cash, alternating first mover, and non-cash compensation, measured with noisy habits against r2.

## Limits
- r2 came from a search against bots; a human may find holes bots did not. Every table is bot vs bot.
- Results between fixed styles move a lot with small cash changes; all numbers here are ±6 pts at best (300 games) and should be read as bands.
- First-timer models are guesses.
