# Ninkyō — Exploration Checkpoint 3 (early game: month lock, tier ladder, start cash; fairness)
*Nov 14, 2026 · engine `Simulations/v13_sim` · data = export v13 · nothing decided here, no game numbers changed · follows Checkpoints 1 and 2*

## Decided before this round (Tata, Nov 14)
- Rival brain: r2-style habits (Checkpoint 2) for the Normal rival.
- Newcomers: a rival rank between games (wins make the rival ease later, losses sooner). One difficulty, no menu.
- Idea to test (Tata): bars, venues and dens can't be opened until month X, to slow the early game and remove the month-1 head start.

## How this round was measured
- **Bots re-trained per rule.** For each rule variant, 3 rounds of self-play: a search finds the best counter-style to the current champion, which becomes the next champion (`hself.ts`, champions in `results/self_<variant>.json`).
- **Population fairness (new).** Pool of 9 styles (the variant's 4 champions, 4 strong styles from earlier searches, 1 careful player). Every style plays every style from both seats, with small habit noise: 2,430–4,050 games per row (`hfair.ts`). Mirror matches of one style were too jumpy to trust.
- Rule switches (engine copy, off by default): `unlock` (business type can't be started before month N), `tiers` (needs a business of the tier below: stall/restaurant → bar → venue → den), `landCap` (blocks bought per month early on), `turnOrder.alternate` (families take turns moving first; the coin flip decides month 1).

## Result 1: fairness under today's rules
| Setting | First mover wins |
|---|---|
| Equal cash | 70.9% |
| First mover −¥400 | 78.0% |
| First mover −¥850 (today) | 62.7% |
| First mover −¥1,300 | 39.7% |
| First mover −¥1,700 | 22.2% |
| **Equal cash, alternate who moves first** | **50.0%** (4,050 games) |
| Alternate, month-1 mover −¥300 / −¥600 | 49.4% / 45.5% |
- Among strong styles today's ¥850 head start is not fair (62.7%), and the cash curve is steep and bumpy (it goes up before it goes down).
- **Alternating who moves first, with equal cash, is fair and flat.** No cash handicap needed.

## Result 2: the early-game variants (re-trained bots; "fair cash" = handicap where the first mover wins ~50%)
| Variant | Fair cash handicap | Alternate + equal cash | Town 90% owned | Final NW | Venues / dens per family | Police raids | Fights per game | Month-6 leader wins | Finishes within 10% |
|---|---|---|---|---|---|---|---|---|---|
| Today's rules | ~¥1,100 | 50% | month 11.8 | ¥334k | 1.5 / 0.5 | 0.8 | 0.33 | 58% | 55% |
| Month lock (bar 2, venue 4, den 6) | ~¥1,650 | 84% | 12.9 | ¥281k | 0.2 / 0.2 | 0.0 | 0.22 | 69% | 55% |
| Month lock + land cap (2 blocks a month to month 3) | ~¥1,650 | 66% (53.6% with −¥400) | 13.3 | ¥280k | 0.2 / 0.1 | 0.0 | 0.53 | 60% | 60% |
| Tier ladder ("built" counts) | ~¥1,650 | 89% | 12.9 | ¥278k | 0.3 / 0.0 | 0.0 | 0.18 | 64% | 61% |
| Tier ladder + land cap | ~¥1,650 | 63% (52.8% with −¥400) | 13.5 | ¥283k | 0.7 / 0.0 | 0.2 | 0.50 | 62% | 63% |
| Start cash ¥9,000 only | ~¥1,300 | 65% | 13.9 | ¥263k | 0.2 / 0.1 | 0.0 | 0.24 | 70% | 42% |
| Month lock + start cash ¥9,000 | ~¥1,500 | 86% | 15.5 | ¥223k | 0.1 / 0.0 | 0.0 | 0.22 | 66% | 41% |
(Rows are read at the fair-cash handicap; "today's rules" at −¥850.)

- **The lock does remove the month-1 venue, but it removes venues and dens from the whole game.** They drop from 1.5 / 0.5 per family to about 0.2 / 0.2. By the time they unlock, cash has gone into land and small businesses, and converting (new build cost + 25% + a demolition month) is too expensive. Police raids fall to zero: the risk side of the game goes quiet.
- **It slows the game only a little** (town 90% owned about one month later).
- **It makes moving first worth more.** With nothing big to buy, month 1 is a land rush: at equal cash the first mover wins 92%. Alternating alone does not fix it (84%); a land cap plus alternating plus about ¥400 does (53.6%).
- **Lock + land cap gives the closest games** of any variant: 60% finish within 10%, and the month-6 leader wins 60% (less snowball).
- **Tier ladder:** if the lower-tier business must be *open*, the game turns into constant raiding (6.7 fights a game, nobody reaches venues): raiding your only bar blocks your venue. If a *built* one counts, it behaves like the month lock.
- **Lower start cash alone** slows the game more but gives fewer close finishes and also removes venues and dens.

## Result 3: fights among strong styles are rare in every variant
0.2–0.9 fights a game, in 13–28% of games. Strong styles keep free men and are not worth attacking. The target of 2–4 fights is not met for strong play under any early-game rule. Still open from Checkpoint 2: a rule that makes the rival attack sometimes even when the player holds free men.

## Recommendations (for Tata to decide)
1. **Adopt alternating first mover with equal cash** (both start ¥12,000; "You pick first this month" shown each month). It is fair under today's rules without a handicap.
2. **Don't adopt the month lock alone.** If the slower opening is wanted, test it as a package next round: month lock + land cap (2 blocks a month to month 3) + alternating first + about ¥400 for the month-1 second mover + **a cheaper Upgrade** (e.g. no demolition month, pay only the difference), so venues and dens come back later in the game instead of vanishing.
3. Then re-train the rival (r2 method) and the rank steps under the chosen rules, add the rival attack rule, and run a final exploit search.

## Limits
- Champions come from 3 rounds of self-play; a human may value dens more than the bots do (the bots manage Suspicion badly), so "dens vanish" may be overstated. The drop relative to today's rules, measured with the same method, is still large.
- First-timer models were not part of this round; every champion here beats them easily (no easing was applied).
- All rows are bot vs bot, about ±2 pts on the first-mover numbers.
