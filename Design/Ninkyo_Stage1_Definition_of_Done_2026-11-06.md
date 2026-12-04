# NINKYŌ 任俠 — Stage 1 Definition of Done
*Nov 6, 2026 · Based on GDD v1.5 and Numbers sheet v2*

Stage 1 is the **first playable build**. It also replaces the paper prototype: placeholder visuals, playable in a browser, tested on 2–3 people before any art work.

## Decisions for Stage 1
| Decision | Choice |
|---|---|
| Device | **Laptop browser (Chrome), landscape.** Phone is out of scope |
| Protection fees | **One level (Low / Mid / High) for all your residential blocks** |
| Visuals | Placeholder (grey boxes, simple shapes, real labels) |
| Fights | Not in Stage 1 (Stage 2) |

## Stage 1 is done when…

### Playable
- [ ] Start a new game, play 12 months, see the win/lose screen, and restart
- [ ] The 8×5 mirrored map shows zone, owner, guards and business on all 40 blocks
- [ ] You can **buy blocks** (land price + guards) and **recruit members** (recruit cost + monthly upkeep)
- [ ] You can **build all 5 businesses**, with build time (stall same month · restaurant/bar 1 month · entertainment/gambling 2 months)
- [ ] Alley blocks only allow stall, restaurant and bar
- [ ] You can **set one protection fee level** and **bribe the police** (max 1 per month, cost rises 50% each time)
- [ ] The **Street Report** shows every business's demand roll (Slow / Normal / Busy) at the start of the month
- [ ] Ending the month calculates income, upkeep, Heat (incl. cooldown and police-box ×1.5), Trust (incl. ±20% income effect), land growth, police raids and loss conditions
- [ ] The **rival** plays its turn using the Rival-tab rules (economy only)
- [ ] The **top bar** shows your cash, Net Worth, Trust, Heat and members (total / spare), plus the rival's Net Worth and members (rival cash hidden)
- [ ] **Month Report** shows income by source and you vs. rival
- [ ] Customer dots walk into shops during Street Life (simple animation; more income = more dots)

### Quality
- [ ] Runs in Chrome on a laptop with no install
- [ ] **All numbers come from one data file** exported from the numbers sheet, never typed into the code
- [ ] A **fixed random seed** reproduces the same game (for testing)
- [ ] An **auto-play test** runs 100 games with no errors, and results land within ~10% of the numbers sheet
- [ ] 10 full manual playthroughs with no crashes
- [ ] A first-time player finishes a game in **30 minutes or less without help** (test with 2 people)

### Not in Stage 1
Fights · event cards · per-block fees · final art · sound · saving/loading · mobile · AI dialogue

## Screens (wireframes)
1. Title — New Game, How to Play
2. Main screen — map + top bar + action panel
3. Block panel — buy, build, guards
4. Street Report — start of month
5. Month Report — income breakdown, you vs. rival
6. End screen — win/lose, final comparison, Play Again
