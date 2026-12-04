# Ninkyō — Exploration Checkpoint 1 (Phase 1: diagnosis + benchmark bots)
*Nov 11, 2026 · engine `Simulations/v13_sim` (copy of v12_sim, new knobs off by default) · data = export v13 · nothing decided, no game numbers changed*

## Setup
- Baseline reproduced: mirror with varied habits 49.4%, 2.95 fights/game (same as v12).
- **Benchmarks now play the shipped rival** (fixed habits, reserve exactly 2), because the game's rival has no habit noise. `RIVALNOISE=1` restores the old varied-habits rival.
- New scripts: `hlib.ts` (bot harness) · `hsearch.ts` (evolutionary search for the strongest fixed style, resumable) · `hablate.ts` (which habits matter) · `hauto.ts` (loss autopsy) · `hsteep.ts` (skill → win-rate steepness, rival variants × player ladder) · `hlook.ts` (look-ahead bot) · `hq.ts` (rival Net Worth spread). Bots found: `v13_sim/results/bots_phase1.json`.
- New test-bot knobs (engine copy only): `reserveMode: 'safe'`, `minBuildIncomeUntil`, `buyFirst`, `endgameFees`; fight: `attackFrom`, `noSlow`, `endgameDismiss`.

## Findings
**1. A peaceful economy bot beats the shipped rival 95–98% of the time.**
Search over ~40 habits (4 runs, ~200k games each, winners re-tested on 1,000 unseen games): best fixed style "win1" wins **97.7%** (first 97.7% / second 97.7%), Net Worth ¥351k vs ¥297k, **0 attacks made, 0 attacks received**. Other seeds: 95.3% (400 games), 96.6% (500).
Its style: cash reserve 0.5 months · keeps 3 free men, never attacks · Mid fees, High in month 18 · no gambling dens, 1 venue, ~6–7 bars · bribes only at Suspicion 90 · buys 15 blocks vs the rival's 13.

**2. One habit explains almost all of it: the cash reserve.**
| Player | Wins vs shipped rival (400 games) |
|---|---|
| Rival clone | 50.0% |
| Rival habits + 3 free + reserve 0.5 | 86.5% (but bankrupt 7.5%) |
| win1 with reserve put back to 2 | 48.0% |
| win1 with any other single habit put back | 92–95% |
The other habits mainly remove the bankruptcy risk. The lead is all own growth (+¥50k), none from hurting the rival (+¥1k).

**3. A player who keeps ≥ 2 free men is never attacked. War is opt-in for the human.**
The rival only attacks at ≤ 1 free (or to strike back). Against win1 it attacked 0.00 times a game.

**4. In the sims, attacking makes bots worse, not better.**
| Bot (best found under the constraint) | Wins (1,000 unseen) | Same bot, never attacking |
|---|---|---|
| ≥ 3 attacks a game ("war3", 3.3 attacks, from ~month 11) | 80.2% | 89.6% (attacks cost 11 pts) |
| ≥ 6 attacks a game ("war6", 7.1 attacks) | 35.2% | 78.6% (attacks cost 49 pts) |
So against bots, war is not dominant; the risk in the sims is the opposite (war is a losing habit). **Not reproduced:** the playtest rival at ~¥180k. Rival final Net Worth vs war bots: median ¥266–272k, ≤ ¥200k in only 3–6% of games (0% vs win1). The designer's attacks did more damage than any bot's. Needs a real game log.

**5. The game is very steep: small edges decide almost every game.**
- vs win1, the leader at month 6 wins 92% of games; ~1.3 lead changes after month 3.
- Rival clone vs shipped rival: wins **33–35% going first, 73% going second** (the head start was tuned with habit noise, the shipped rival has none).
- Reserve sweep (rival habits + 3 free): r=2 → 48.8% (first 8% / second 84%), r=1.75 → 80.5%, r=1.25 → 89.5%, r=0.5 → 86.5%. Jagged, not smooth: month-1 affordability thresholds, then snowball.
- This is why "rival reserve 1.5" produced a knife-edge. Any single-number fix will.

**6. First-timer models already lose to the shipped rival** (300 games each): rival habits with 0 free 34.0% · 1 block a month, Mid fees, 0 free 33.7% · cautious (reserve 3, 1 free) **7.7%**.

**7. Preview: stronger fixed rivals trade one problem for another** (300 games per cell, player win %)
| Rival | First-timer A | First-timer B | Cautious C | Shipped clone | Careful + 3 free | win1 |
|---|---|---|---|---|---|---|
| Shipped (reserve 2) | 34.0 | 33.7 | 7.7 | 53.7 | 81.3 | 97.7 |
| Reserve 1.5 | 32.3 | 25.0 | 3.3 | 29.3 | 49.3 | 69.0 |
| Reserve 1 | 32.0 | 29.0 | 9.0 | 31.0 | 57.0 | 69.0 |
| Reserve 0.5 | 24.7 | 59.0 | 5.3 | 25.0 | 51.7 | 60.3 |
| Plays win1 exactly (never attacks) | 38.7 | 8.7 | 1.3 | 4.0 | 35.0 | 47.3 |
Seat splits inside these cells are extreme (e.g. win1 vs reserve 0.5: first 98.6% / second 25.0%).

**8. Look-ahead bot** (each month tries 7 styles, plays the rest of the game forward twice with unknown luck, keeps the best; 60 games, ±12 pts): vs shipped rival 90% (it maximises the margin: ¥368k vs ¥279k, ~1 attack a game); vs a rival playing win1: **75%**, where the best fixed style gets ~60%. Reading the board is worth ~15 pts and it does use attacks (1.3 a game).

## What this means
- The rival is not just "a bit too safe". A fixed rival will be a pushover for experienced players or a wall for newcomers, because the win-rate curve is so steep.
- Hitting "rival wins 40–60% vs experienced players" needs some mix of: a smarter economy for the rival, a rival that reads the gap and adapts, difficulty levels, and a less steep game (month-1 thresholds, land-boom snowball, comeback tools).
- War balance has two separate problems: the human can switch war off (keep 2 free), and the designer's war was far stronger than any bot's.

## Limits
- All bots are rule-based styles; a human can still do things they can't (timing, targeting, selling). Look-ahead results are 60 games.
- The ~¥180k playtest rival is unexplained.
- First-timer models are guesses until a real first-timer plays.
