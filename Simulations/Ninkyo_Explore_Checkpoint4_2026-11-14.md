# Ninkyō — Exploration Checkpoint 4 (rival re-trained under the month lock; a dominant build appears)
*Nov 14, 2026 · engine `Simulations/v13_sim` · data = export v13 · nothing decided here, no game numbers changed · follows Checkpoints 1–3b*

## Confirmed before this round (Tata)
Lock: bar from month 2, venue from month 4, den from month 6 · demolition month 1 → 0 · no taking turns, no land cap · rival brain re-trained · rival rank between games.
Rules used in this round: that lock + demolition 0 + first mover ¥10,600 (provisional).

## What was done
- Rival re-trained under the lock (`hrsearch.ts`, 4 searches, panel of the lock's self-play champions) → **"v3"** (`results/rivals.json`).
- Counter-style searches against v3 (`hsearch.ts`), one more rival round against those counters, then counter searches against the strongest style found.
- Payoff matrix of 10 styles against each other under several lock variants (`hmatrix.ts`, 100–150 games per cell, about ±8–10 pts), with the rival's best mix of styles.

## Result 1: with the confirmed lock, one build beats everything
The counter search to v3 found a style ("z3b") that then beat every other strong style:
- **Its plan:** High fees from month 1 · only restaurants at first (no stalls before month 8) · venues from month 4, as many as possible · never converts · no bars, no dens.
- **Under the confirmed lock (demolition 0):** it wins 76–97% against the other strong styles and 88% against v3. Counter searches against it found nothing better than about 50%, and that counter is close to a copy of itself. Against the same build with the rival's fight habits added, the searches found only 8%; a plain copy of the build gets 52%.
- **With demolition left at 1 month:** it wins 94–100%.
- **Under today's rules (no lock) the same style wins only 10–18%.** The lock creates the dominance: with bars locked, the restaurant is the only good opener.

## Result 2: which lock keeps several styles alive (10 styles, each vs each)
| Rules | Best style vs the other strong styles | Styles within reach of the best rival mix |
|---|---|---|
| Today's rules | no dominant style | 5 styles at 43–51% |
| Bar 2, venue 4, den 6 (demolition 1) | 94–100% | 1 (all others ≤ 7%) |
| Bar 2, venue 4, den 6, demolition 0 (confirmed set) | 76–97% | 1 (all others ≤ 23%) |
| Venue 4, den 6, bars free (demolition 1) | 69–91% | 1 (others 10–31%) |
| **Venue 4, den 6, bars free, demolition 0** | 54–71% | **7 styles at 42–55%** |
- Leaving bars unlocked and setting the demolition month to 0 is the only lock tested that keeps several builds viable.
- Its cost (Checkpoint 3b): the fair head start is about ¥1,900–2,000 instead of ¥850 (first mover starts about ¥10,000).

## Result 3: the re-trained rival (v3) under the lock
- Against the lock's strong styles the player wins 28–41% (200 games per row), so the rival wins 59–72%. Against the dominant build the player wins 83–88%.
- **Fights are in range for the first time:** v3 attacks whenever it is worth it (from month 7, 60% chance or better, never in a Slow month), up to 2.5 attacks a game depending on the opponent; with the player's own attacks, 1.2–2.6 fights a game against strong styles.
- First-timer models win 0–3% against v3.

## Result 4: rival rank steps
- "Ease when ahead" barely helps under the lock (first-timer models 8–27% when easing at +5%, 0–7% when easing at +15% or later). The gap is skill at the new upgrade economy, not pace.
- Skill tiers work better as rank steps (player win %, 200 games per row):

| Rival tier | First-timer models A / B / C / D | Careful + 3 free | Strong styles |
|---|---|---|---|
| 1. Shipped habits | 78 / 42 / 35 / 53 | 84 | ~100 |
| 2. Shipped, reserve 1.25, upgrades sooner | 67 / 29 / 16 / 27 | 52 | 94–98 |
| 3. v3 economy, reserve 1.5, cautious | 47 / 15 / 5 / 10 | 25 | 92–96 |
| 4. v3 economy, reserve 1.0 | 28 / 4 / 3 / 5 | 15 | 80–88 |
| 5. v3 | 3 / 1 / 0 / 0 | 1 | 28–41 |
| 6. Dominant build + v3 fight habits | 1 / 2 / 0 / 0 | 1 | 12–18 |
The step from tier 4 to tier 5 is too big and needs one or two tiers in between.

## Options (Tata to decide)
- **A (recommended): change the lock to "venue from month 4, den from month 6", bars free, demolition month 0.** Still removes the month-1 venue, keeps several builds alive. Head start about ¥2,000 (to tune).
- **B: keep the bar lock** and remove the restaurant-rush dominance with numbers (restaurant cost or income, High-fee Trust cost). Needs another round; outcome not known.
- **C: drop the lock**, keep today's opening and only fix the head start (~¥1,100).
After the choice: re-train the rival for those rules, fill the rank tiers, tune the head start, run the final counter search, then Sim Report v12 → Numbers v14 → GDD v3.1 → S4 prompt.

## Limits
- Matrix cells are 100–150 games. "Dominant" is the result of searches that ran a few generations; a longer search or a human may still find a counter.
- Bots undervalue dens (weak Suspicion management); a den-heavy human line is not represented.
- Head start, rank tiers and the final counter search are not finished: they depend on the lock choice.
