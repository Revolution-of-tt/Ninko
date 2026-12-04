# Ninkyō — Checkpoint 5: proposed final set for S4 (for Tata's sign-off)
*Nov 14, 2026 · engine `Simulations/v13_sim` · data = export v13 + the changes below (sim patches only; the sheet, export and game are unchanged until sign-off) · follows Checkpoints 1–4*

## Decisions so far (Tata)
One difficulty, no menu · adaptive rival, rival rank between games · early lock chosen Nov 14: **venue from month 4, den from month 6, bars free, demolition month 0** · no taking turns, no land cap · fight numbers unchanged.

## Proposed set
| # | Change | Value | Status |
|---|---|---|---|
| 1 | Entertainment venue can't be started before | month 4 (opens month 6) | decided |
| 2 | Gambling den can't be started before | month 6 (opens month 8) | decided |
| 3 | Converting: demolition time | 1 month → 0 (the 25% fee stays) | decided |
| 4 | First mover's start cash, top rival tier | ¥11,150 → **¥9,800** (going first costs ¥2,200) | proposed |
| 5 | First mover's start cash, tiers 1–3 | **¥10,600** (¥1,400) | proposed |
| 6 | First mover's start cash, tiers 4–5 | ¥10,200 (¥1,800) | proposed, not yet tested |
| 7 | Rival: 6 skill tiers, new habits and attack rule | below | proposed |
| 8 | Rival rank between games | win → one tier up, loss → one tier down, first game at tier 1 | proposed |
Unchanged: start cash ¥12,000, land prices and boom, all business numbers, fees, bribes, every fight number.

## The top-tier rival ("RA") in plain words
- **Economy:** High fees all game · buys Empty spaces, then Shops, never Villages, at most 3 blocks a month · until month 5 builds nothing smaller than a restaurant; then the best business it can afford · at most 1 venue and 1 den (den from month 10) · never converts · keeps only what a Slow payday can't cover plus half a month of salaries · bribes at Suspicion 80.
- **Defence:** free men = half of your free men (your lowest over 2 months), at least 1, up to 12; at least 5 for three months after you attack it.
- **Attacks:** from month 3, never in a Slow month, never Villages or Shops. Attacks when you have ≤ 4 free men, it can reach 65% and the gain covers the cost. Strikes back at 45%.
- **Behind by 10%:** no reserve, up to 2 dens, attacks at 55%. **Ahead by 5%:** 2 months of reserve, only strikes back.
- Tiers below it use the same list with handicaps (bigger reserve, today's fee rule, later and rarer attacks); tiers 1–2 are today's rival habits.

## Results under the proposed rules
**Rival tiers (player win %, 200 games per cell, small habit noise, first mover ¥9,800)**
| Tier | What it is | First-timer models A / B / C / D | Careful + 3 free | Strong styles |
|---|---|---|---|---|
| 1 | Today's rival habits | 79 / 55 / 38 / 47 | 74 | 88–100 |
| 2 | Today's habits, reserve 1.25, upgrades sooner | 49 / 44 / 20 / 27 | 57 | 89–96 |
| 3 | New economy, reserve 1.5 months, today's fee rule, attacks only weak players from month 7 | 41 / 54 / 14 / 21 | 33 | 77–95 |
| 4 | New economy, reserve 1 month, no behind/ahead switch | 17 / 25 / 7 / 5 | 12 | 60–78 |
| 5 | Top tier with a bigger reserve | 10 / 17 / 2 / 1 | 5 | 44–61 |
| 6 | Top tier (RA) | 5 / 12 / 0 / 1 | 4 | **38–53** |
- **Top tier vs experienced play:** strong styles win 38–53%; the best counter-style three dedicated searches found wins **53%** (1,000 unseen games; the others 44% and, when forced to attack, about 25%). The rival wins roughly 47–62%: inside the 40–60% target.
- **Fights:** the rival starts 0.2–2.9 attacks a game depending on tier and opponent; against strong styles 1–3 fights a game in total.
- **No bankruptcies** in any row.

**Head start (9 strong styles, each vs each, 1,944 games per row)**
| First mover starts | First mover wins |
|---|---|
| −¥1,700 | 61.8% |
| −¥2,000 | 62.6% |
| −¥2,100 | 57.5% |
| −¥2,150 | 54.0% |
| **−¥2,200** | **49.0%** |
| −¥2,250 | 45.0% |
| −¥2,300 | 37.7% |
- Around the fair value (−¥2,000 to −¥2,300): town 90% owned month 13.3 (today 11.9) · final Net Worth ~¥306k · 0.8 venues and 0.4 dens per family · police raids 0.1 per family · fights in about half the games · 56–66% of games finish within 10% · the month-6 leader wins 44–65% (less snowball than today).
- The curve is steep near the fair value (about 7 pts per ¥100), like today's.
- **Weaker styles need a smaller head start.** Against tiers 1–2, ¥2,200 over-compensates (a slow first-timer model wins 5% going first and 99% going second); at ¥1,400 the seats are close (57% / 51% for a rival clone). Hence a head start per tier (rows 4–6 above).

## What S4 would contain
1. Playtest fixes already agreed (Handoff v6.1): "Attack" wording and clearer banners, Suspicion projection and per-month changes, "Staff all", recruit stepper reset, layout fits the window, closed-tile label, "Rival hired N free men" hint, payback line in the build panel.
2. Rules: rows 1–3 (venue/den lock shown on the build panel: "Available from month 4"), demolition month 0.
3. Rival v2: six tiers as data, the new habits (safe reserve, minimum business early, behind/ahead switch, scaled defence, new attack rule), rank stored between games, head start per tier on the coin-flip screen.

## Still to do after sign-off
- Test the tier 4–5 head start; re-check tier spacing (tier 3 → 4 is a big step for careful players).
- Sim Report v12 → Numbers v14 (sheet + export; the scripted Honest/Greedy plans must respect the lock) → `checkexport` + `plancheck` → GDD v3.1 → S4 prompt (+ files in `ninkyo-game/designer-inbox/S4/`).
- The balance gate needs a new definition for `npm run balance`: the population measure replaces "rival vs rival, first mover 47–53%".

## Risks to keep in mind
- Everything is bot vs bot. Bots manage Suspicion badly and undervalue dens; a den-heavy human line (the Nov 13 game) is not represented.
- The first-timer models are guesses; the rank system is the safety net.
- ¥2,200 is a large head start (18% of start cash) and the fair value is sensitive (±¥50 moves the first mover about ±4 pts).
- Venues and dens are rarer than today (about 1.2 per family vs 2.0).
