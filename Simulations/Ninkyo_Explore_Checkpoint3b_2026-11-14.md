# Ninkyō — Checkpoint 3b: the month lock on its own
*Nov 14, 2026 · `Simulations/v13_sim` · follows Checkpoint 3 · nothing decided, no game numbers changed*

**Tata's direction:** no taking turns, no land cap. Only "some businesses are locked in the first months". Keep the game simple.
**Tested:** lock variants alone, changing only numbers of rules that already exist (the first mover's cash, the convert cost). Bots re-trained per variant (`hself.ts`, 3 rounds), then the 9-style population measure (`hfair.ts`, 1,944–2,430 games per row). "Fair head start" = first-mover cash handicap where the first mover wins ~50% (±¥150).

| Variant | Fair head start | Venues / dens per family | Fights per game | Town 90% owned | Final NW | Month-6 leader wins | Finishes within 10% |
|---|---|---|---|---|---|---|---|
| Today's rules | ~¥1,100 (today's ¥850 gives 62.7%) | 1.5 / 0.5 | 0.33 | month 11.9 | ¥334k | 58–70% | 54–56% |
| Bar from 2, venue from 4, den from 6 | ~¥1,650 | 0.2 / 0.2 | 0.22 | 12.9 | ¥281k | 69% | 55% |
| Bar from 2, venue from 3, den from 4 | ~¥1,650 | 0.2 / 0.2 | 0.22 | 12.9 | ¥281k | 69% | 54% |
| Venue from 3, den from 5 (bars free) | ~¥2,000 | 0.3 / 0.3 | 0.25 | 12.9 | ¥281k | ~57% | ~48% |
| Venue from 4, den from 6 (bars free) | ~¥2,000 | 0.2 / 0.1 | 0.23 | 12.9 | ¥280k | ~57% | ~48% |
| Bar 2 / venue 4 / den 6 + no demolition month (fee stays 25%) | ~¥1,400 | 0.4 / 0.6 | 0.42 | 12.8 | ¥295k | 70% | 51% |
| Bar 2 / venue 4 / den 6 + free convert (no month, no fee) | ~¥1,650 | 0.8 / 0.1 | 0.37 | 13.1 | ¥301k | 61% | 48% |
| Venue 3 / den 5 + free convert | ~¥2,000 | 0.5 / 0.6 | 0.42 | 12.7 | ¥295k | 62% | 50% |

- The lock works alone if the head start grows from ¥850 to about ¥1,400–1,650. The cash curve is smooth with the lock (no bump), unlike today's.
- Locking bars too needs a smaller head start than leaving bars free (~¥1,650 vs ~¥2,000).
- The lock length barely matters (venue from 3 or 4 gives the same result): what matters is that the month-1 venue is gone.
- Cost: venues and dens drop from about 2.0 per family to about 0.4. Setting the demolition month to 0 (an existing number) brings them back to about 1.0 and raises fights a little.
- The game slows by about one month.

**Suggested set (to confirm):** bar from month 2, venue from month 4, den from month 6 · first mover's cash about ¥10,600 (final value after the rival is re-trained) · demolition month 1 → 0.
**Limits:** bot vs bot; bots manage Suspicion badly and may undervalue dens.
