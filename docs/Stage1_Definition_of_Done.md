# NINKYŌ 任俠 — Stage 1 Definition of Done (v6)
*Nov 9, 2026 · Based on GDD v2.4 and Numbers sheet v12 (data/game-data.json v12) · v6 changes only the auto-play pass rules (box 23): town-pacing target corrected and scripted-plan numbers updated for v12 · v5 added the playtest changes (18 months, selling, converting, no guard on empty land, staff on opening, Empty spaces at sale value) and changes the first-game target to 40 minutes. Ticks from v4 that still hold are carried over; items touched by v2.2 are reopened until milestone R2 re-checks them.*

Stage 1 is the **first playable build**. It also replaces the paper prototype: placeholder visuals, playable in a browser, tested on 2–3 people before any art work.

## Decisions for Stage 1
| Decision | Choice |
|---|---|
| Device | **Laptop browser (Chrome), landscape.** Phone is out of scope |
| Protection fees | **One level (Low / Mid / High) for all your Village blocks** |
| Visuals | Placeholder (grey boxes, simple shapes, real labels) |
| Fights | Not in Stage 1 (Stage 2) |
| Game length | **18 months** (v5) |
| Balance check | **Varied-habits mirror matches** (v5); identical bots shown for info only |

## Stage 1 is done when…

### Playable
- [ ] Start a new game, play **18 months**, see the win/lose screen, and restart
  *Reopened (v5): 12 → 18 months. Was checked in M9 for 12 months.*
- [x] A **new random 8×5 town** is generated each game from the fixed ingredients (GDD §5)
  *Checked: `town.test.ts` (counts, owners, guarantees over 200 seeds); New game uses a new seed each time.*
- [ ] The map shows zone, owner, guards and business on all 40 blocks, with **bonus** (×1.3 income) and **watched** (Suspicion ×1.5) empty spaces marked, and **"?" hover tips** on the station, shrine and police box. **New (v5):** businesses waiting for staff show "Ready · needs N"; owned Empty spaces show their sale value
  *Reopened (v5) for the new tile states.*
- [ ] You can **buy any number of free blocks anywhere** (price + guards; **Empty spaces need no guard**) and **recruit gang members** (recruit cost + monthly salary)
  *Reopened (v5): Empty space guards = 0.*
- [ ] **Payday at the start of the month:** income in and salaries out before planning; every purchase needs cash in hand; anything that earns this month pays the moment you get it (block when bought, business when staffed); a recruit pays ¥300 + the first salary
  *Reopened (v5): staffing pays at once; selling and converting keep income already paid.*
- [x] You can **dismiss free gang members** (Gang tab): this month's salary comes back, the recruit cost doesn't; guards and staff can't be dismissed
  *Checked (Nov 8): `payday.test.ts`; auto-play also tries Dismiss at random.*
- [x] If payday leaves cash below ¥0, the **Street Report and End month button warn** with the amount; fixing it removes the warning; still below ¥0 at End month = **Bankrupt** ending
  *Checked (Nov 8): browser seed 5. Text gains "or sell land" in v5 (re-check the wording only).*
- [ ] You can **build all 5 businesses**, with build time (stall same month · restaurant/bar 1 month · entertainment/gambling 2 months). **They hire nobody while building and open only once staffed** (stall staffed as part of building)
  *Reopened (v5): staff on opening.*
- [ ] **NEW · Staffing:** a business that is ready shows in the Street Report and Block panel; one click staffs it (hiring the missing ones at ¥400 each); until staffed it earns nothing, adds no Suspicion and can't be raided
- [ ] **NEW · Selling:** you can sell an owned Empty space (with or without a business): the market drops one step first, you get the current price − 3% agent fee, a business on it is lost, guards and staff become free; the rival never sells
- [ ] **NEW · Converting:** you can change a business into another type: new build cost + 25% of the old build cost, 1 month of demolition, then normal build time; the old business's value leaves Net Worth
- [x] You can **set one protection fee level** (¥ vs Trust) and **bribe the police** (max 1 per month, cost rises 50% each time)
  *Checked: `actions.test.ts` (max 1 bribe a month, ¥2,000 → ¥3,000 → ¥4,500); in the browser.*
- [x] The **Street Report** shows the month's **town demand** (Slow / Normal / Busy, one roll shared by every business and both families) and each business type's multiplier
  *Checked: `screensView.test.ts`; in the browser. (v5 adds the "ready to open" line, covered by the Staffing box.)*
- [ ] Ending the month calculates income, salaries, Suspicion (incl. cooldown and watched-space ×1.5), Trust (incl. ±20% income effect), land growth, police raids and loss conditions. **Net Worth counts Empty spaces at sale value**
  *Reopened (v5): scripted plans are now 18 months with raids applied; per-block land value; sale-value Net Worth.*
- [ ] The **rival** plays its turn using the Rival-tab rules (economy only), **including v10: staff first, no business that can't earn 4 months, convert when it can earn 2×, fees High at 95 / Low at 80, never sells**
  *Reopened (v5).*
- [x] The **top bar** shows your cash, Net Worth, Trust, Suspicion and gang members (**working / total · free**), plus the rival's Net Worth and gang members (rival cash hidden)
  *Checked: `view.test.ts` (rival cash never included); in the browser. ("Month N of 18" comes from the data file.)*
- [x] The **side panel has tabs**: Overview · Gang · Fees · Police · Property (Fight shown as "later")
  *Checked: in the browser.*
- [ ] **Month Report** shows income by source, salaries, and changes to Trust, Suspicion and land value. **New (v5):** "Land boom: your empty spaces +¥X", and Sold / Converted lines when used
  *Reopened (v5).*
- [x] Customer dots walk **along the streets** into businesses during Street Life (4 kinds from Factory, Port, Offices, Station, Shrine; more income = more dots; skippable)
  *Checked: `streetLifeView.test.ts`; screenshots in the browser. (Only open businesses get dots: re-check with staffing.)*

### Quality
- [ ] Runs in Chrome on a laptop with no install
  *Ready, needs you: the production build works from any simple web host (`npm run build`, checked with `npm run preview`). For playtests, run it on your laptop (`npm run dev`); putting it online is your call.*
- [ ] **All numbers come from one data file** exported from the numbers sheet, never typed into the code
  *Reopened (v5): new sections `selling`, `converting`, `staffing`, `netWorth`, `rival.v10`, `balanceTest` must be read from the data file.*
- [x] A **fixed random seed** reproduces the same game (for testing)
  *Checked: determinism tests; `?seed=123` in the address.*
- [ ] An **auto-play test** runs 100 games with no errors, and results land within ~10% of the numbers sheet
  *Reopened (v5). Pass rules: (a) the 18-month scripted plans match the sheet within 1% every month in solo mode (v12: Honest ¥197,245 with no raid, Greedy ¥178,294 with a raid in month 16); (b) `npm run balance` with **varied habits**: first mover wins 47–53% (design sims: 48.9% at ¥11,150), **all Empty spaces owned at month 11 or later, and the whole town 90% owned at month 12 or later** (sims: 11.7 and 12.4). *v6: the old target (90% owned at month 13+) came from v10 numbers where the late "fill" was overpriced Village/Shops blocks nobody wanted; after v12 they get bought, so the town fills earlier by design. Whether months 13–18 feel interesting is a playtest question: tune pacing only if playtesters say no.* (c) no allowed sequence of moves within one month gains cash without time passing (buy/sell, convert there and back); (d) random auto-play including sell, convert and staff: 0 rule problems.*
- [ ] 10 full manual playthroughs with no crashes
  *Needs people: see the playtest sheet in docs/Stage1_DoD_report.md.*
- [ ] A first-time player finishes a game in **40 minutes or less without help** (test with 2 people)
  *Needs people (v5: target raised from 30 to 40 minutes for 18 months).*

### Not in Stage 1
Fights · event cards · per-block fees · final art · sound · saving/loading · mobile · AI dialogue · difficulty levels · selling Village/Shops blocks

## Screens (wireframes)
1. Title — New Game, How to Play
2. Main screen — map + top bar + tabbed side panel
3. Block panel — buy, build, guards, **staff, sell, convert** (v5)
4. Street Report — start of month (**+ ready to open**, v5)
5. Month Report — income breakdown and meter changes (**+ land boom line**, v5)
6. End screen — win/lose, final comparison, Play Again
