# Ninkyō — Sim Report v12 (Stage 2 playtest review → Numbers v14)
*Nov 14, 2026 · engine `Simulations/v13_sim` (copy of v12_sim + exploration tools; every new switch is off by default: with export v13 it still gives 49.4% / 2.95 fights) · final data = `Numbers/export_v14/game-data.json` · detail in Exploration Checkpoints 1–5 (`Simulations/Ninkyo_Explore_Checkpoint*.md`)*

## 1. What changed in the numbers (v13 → v14)
| Change | v13 | v14 |
|---|---|---|
| Entertainment venue can be started from | month 1 | **month 4** |
| Gambling den can be started from | month 1 | **month 6** |
| Converting: demolition time | 1 month | **0** (25% fee stays) |
| First mover's start cash | ¥11,150 | **per rival tier:** tiers 1–3 ¥10,600 · tier 4 ¥10,200 · tiers 5–6 ¥9,800 |
| Rival | one rule set | **six tiers** (`rivalTiers`), rank between games: win +1, loss −1, first game tier 1 |
| Honest test plan | venue in month 1 | bar in month 1, venue in month 4 (final Net Worth ¥181,804; Greedy unchanged ¥178,294) |
Unchanged: start cash ¥12,000, land, all business numbers, fees, bribes, every fight number.

## 2. Why (findings in the order they were found)
1. **The shipped rival loses on economy.** A searched peaceful style wins 97.7% (1,000 unseen games) with zero attacks. One habit explains it: cash reserve 0.5 months vs the rival's 2 (rival habits + 3 free men + reserve 0.5 → 86.5%).
2. **A player with ≥ 2 free men was never attacked**, so war was opt-in.
3. **For bots, attacking lost games** against the shipped rival (best style forced to ≥ 3 attacks: 80% vs 90% without). The designer's den + attack game (¥317k vs ¥221k, Nov 13) is not reproduced by any bot.
4. **The game is steep:** small edges decide most games; fixed-style matchups jump with small cash changes. Fairness is now measured with a pool of 9 styles playing each other from both seats (`hfair.ts`), not with one style against itself.
5. **Today's ¥850 head start is not fair among strong styles** (first mover 62.7%; fair ≈ ¥1,100).
6. **"Ease when ahead" is exploitable** (a counter-style that starts slowly on purpose wins ~90%). Newcomers are handled by rank tiers between games instead.
7. **Early lock, tested alone** (Tata: no taking turns, no land cap): locking bars too creates one dominant build (High fees, restaurants, then venues; 76–97% against every other strong style). **Venue from 4, den from 6, bars free, demolition 0** keeps 7 of 10 styles within 42–55% of the best rival mix.
8. **Rival re-trained under those rules** (evolutionary search against the strongest styles, then counter-style searches against the result).

## 3. Final check on export v14 (`hfinal.ts`, 300 games per cell, small habit noise, each tier with its own first-mover cash)
Player win %:
| Tier | First-timer models A / B / C / D | Rival-v1 clone | Careful + 3 free | Strong styles (4) |
|---|---|---|---|---|
| 1 Today's rival habits | 79 / 57 / 26 / 50 | 58 | 85 | 88–98 |
| 2 Reserve 1.25, upgrades sooner | 41 / 25 / 7 / 18 | 25 | 52 | 81–93 |
| 3 New economy, reserve 1.5, attacks weak players from month 7 | 38 / 47 / 11 / 15 | 21 | 40 | 72–94 |
| 4 New economy, reserve 1.0 | 12 / 18 / 3 / 3 | 3 | 5 | 48–73 |
| 5 Top tier, bigger reserve | 4 / 9 / 2 / 2 | 2 | 5 | 36–56 |
| 6 Top tier | 3 / 9 / 1 / 0 | 1 | 3 | **31–51** |
- **Top tier vs the best counter-style found:** 53% (1,000 unseen games; two other searches: 44%, and about 25% when forced to attack). Target was the rival winning 40–60% against experienced play: it wins about 47–69%.
- **Seats at the top tier:** strong styles win 33–56% going first and 29–49% going second (¥9,800).
- **Fights per game:** 0.0–2.8 depending on tier and opponent; against strong styles 0.9–2.8. The rival starts most of them (up to 2.8 a game at tier 3).
- **Police raids:** ≤ 0.47 per family in every row. **Rival bankruptcies / Trust losses: 0.**
- **Player losses:** the High-fee restaurant style loses by Trust 0 in 12–30% of its games (its own risk); one strong style goes bankrupt in 5% of games against tiers 1–3.
- **Pacing:** town 90% owned around month 13.3 (12.6–15.2); v13 was 11.9 among strong styles. Net Worth ¥250–350k.
- **Head start (pool of 9 strong styles, 1,944 games per row):** first mover wins 49.0% at −¥2,200 (57.5% at −¥2,100, 45.0% at −¥2,250). About 7 pts per ¥100 near the fair value.

## 4. Gates
| Gate | Result |
|---|---|
| Sheet → export → sim | Rival tiers in the export equal the sim's tier file (all 6); `checkexport` validator 0 |
| `plancheck` (engine vs sheet, fights off) | 0.000% on both plans |
| Old mirror gate (tier-1 rival vs itself, varied habits, 2,000 games, ¥10,600) | first mover 53.3% (info only: the mirror no longer describes the game) |
| Bankruptcies (rival) | 0% |
| Police raids | ≤ 0.47 per family |
| Fights | 0.9–2.8 a game against strong play (target 2–4: low end) |
The mirror gate needs a new definition in `npm run balance` (S4): per-tier ladders and the pool measure.

## 5. Known weak points
- **Tier 3 → 4 is a cliff for mid-level play** (careful player 40% → 5%). The tiers are data: add one or two in between after the first-timer playtest.
- **First-timer models are guesses.** Tier 1 gives them 26–79%.
- **Bot vs bot.** Bots manage Suspicion badly and undervalue dens; venues + dens per family fall from about 2.0 to about 1.2 in the sims.
- **The head start is large and sensitive** (18% of start cash at the top tier; ±¥50 ≈ ±4 pts).
- **Searches ran a few generations.** "Best counter 53%" means nothing better was found, not that none exists.
- The top-tier rival charges High fees all game and never buys Villages: check that this reads well in play.

## 6. How to reproduce
```bash
cd Simulations/v13_sim && npm i -D tsx@4 typescript@5
export DATA=../../Numbers/export_v14/game-data.json
npx tsx scripts/hfinal.ts 300                    # tier table
npx tsx scripts/checkexport.ts $DATA             # validator + old mirror gate
npx tsx scripts/plancheck.ts empty.json ../../Numbers/export_v14/test-plans.json $DATA
```
Sheet: `python3 build_numbers_sheet_v14.py` → recalculate (`soffice --headless --convert-to xlsx`) → `python3 export_game_data_v14.py <v14.xlsx> ../Numbers/export_v14`.
