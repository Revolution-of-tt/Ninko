# NINKYŌ 任俠 — Stage 1 Definition of Done (v3)
*Nov 7, 2026 · Based on GDD v1.7 and Numbers sheet v4 (data/game-data.json)*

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
- [x] Start a new game, play 12 months, see the win/lose screen, and restart
  *Checked (M9): full games played in the production build at 1440×900, Title → coin flip → 12 months → End screen → Play again. Endings tested in `screensView.test.ts` and `screensSupport.test.ts`.*
- [x] A **new random 8×5 town** is generated each game from the fixed ingredients (GDD §5)
  *Checked: `town.test.ts` (counts, owners, guarantees over 200 seeds); New game uses a new seed each time.*
- [x] The map shows zone, owner, guards and business on all 40 blocks, with **bonus** (×1.3 income) and **watched** (Suspicion ×1.5) empty spaces marked, and **"?" hover tips** on the station, shrine and police box
  *Checked: `view.test.ts` (tiles, tags, "?" tips from the data file) and in the browser.*
- [x] You can **buy any number of free blocks anywhere** (price + guards) and **recruit gang members** (recruit cost + monthly salary)
  *Checked: `actions.test.ts`; in the browser (Block panel buy, Gang tab recruit).*
- [x] You can **build all 5 businesses**, with build time (stall same month · restaurant/bar 1 month · entertainment/gambling 2 months)
  *Checked: all 5 built in the browser (M9) with the right opening times; `actions.test.ts`, `monthRules.test.ts`.*
- [x] You can **set one protection fee level** (¥ vs Trust) and **bribe the police** (max 1 per month, cost rises 50% each time)
  *Checked: `actions.test.ts` (max 1 bribe a month, ¥2,000 → ¥3,000 → ¥4,500); in the browser.*
- [x] The **Street Report** shows the month's **town demand** (Slow / Normal / Busy, one roll shared by every business and both families) and each business type's multiplier
  *Checked: `screensView.test.ts`; in the browser.*
- [x] Ending the month calculates income, salaries, Suspicion (incl. cooldown and watched-space ×1.5), Trust (incl. ±20% income effect), land growth, police raids and loss conditions
  *Checked: scripted plans match the sheet every month (`testPlans.test.ts`); rule tests in `monthRules.test.ts`.*
- [x] The **rival** plays its turn using the Rival-tab rules (economy only)
  *Checked: `rival.test.ts` (one test per rule), `rivalGames.test.ts` (100 games, 0 bankruptcies, 0 violations).*
- [x] The **top bar** shows your cash, Net Worth, Trust, Suspicion and gang members (**working / total · free**), plus the rival's Net Worth and gang members (rival cash hidden)
  *Checked: `view.test.ts` (rival cash never included); in the browser.*
- [x] The **side panel has tabs**: Overview · Gang · Fees · Police · Property (Fight shown as "later")
  *Checked: in the browser.*
- [x] **Month Report** shows income by source, salaries, and changes to Trust, Suspicion and land value
  *Checked: `screensView.test.ts`; in the browser (Month 1 numbers checked by hand).*
- [x] Customer dots walk into shops during Street Life (simple animation; more income = more dots)
  *Checked: `streetLifeView.test.ts` (dots per income, streets only); screenshots partway through in the browser.*

### Quality
- [ ] Runs in Chrome on a laptop with no install
  *Ready, needs you: the production build works from any simple web host (`npm run build`, checked with `npm run preview`). For playtests, run it on your laptop (`npm run dev`); putting it online is your call.*
- [x] **All numbers come from one data file** exported from the numbers sheet, never typed into the code
  *Checked (M9): the starting fee level moved into `start.feeLevel`. Left in code on purpose: parts of rules ("within 1 block", "below ¥0", a fair coin) and the Street Life look (`src/ui/animationSettings.ts`, approved). See docs/Stage1_DoD_report.md.*
- [x] A **fixed random seed** reproduces the same game (for testing)
  *Checked: determinism tests; `?seed=123` in the address.*
- [x] An **auto-play test** runs 100 games with no errors, and results land within ~10% of the numbers sheet
  *Checked (M9): `src/autoPlay.test.ts` — 100 games, 0 problems. Pass rules agreed with the designer: (a) scripted plans match the sheet within 1% in solo mode ✓; (b) `npm run balance`: first mover wins 51.1% (47–53%) and the town fills at month 11.5 (11 or later) ✓.*
- [ ] 10 full manual playthroughs with no crashes
  *Needs people: see the playtest sheet in docs/Stage1_DoD_report.md.*
- [ ] A first-time player finishes a game in **30 minutes or less without help** (test with 2 people)
  *Needs people: see the playtest sheet in docs/Stage1_DoD_report.md.*

### Not in Stage 1
Fights · event cards · per-block fees · final art · sound · saving/loading · mobile · AI dialogue

## Screens (wireframes)
1. Title — New Game, How to Play
2. Main screen — map + top bar + tabbed side panel
3. Block panel — buy, build, guards
4. Street Report — start of month
5. Month Report — income breakdown and meter changes
6. End screen — win/lose, final comparison, Play Again
