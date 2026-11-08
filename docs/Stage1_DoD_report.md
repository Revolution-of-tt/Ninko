# Ninkyō Stage 1 — Definition of Done report (M9)
*Nov 7, 2026 · data v7 · checked against docs/Stage1_Definition_of_Done.md*

## Summary
**16 of 19 boxes pass. 3 need you:** hosting or a laptop for players, 10 manual playthroughs, and the first-time-player test.

| Check | Result |
|---|---|
| `npm test` | 184 tests pass |
| `npm run build` | passes; the build works from any web folder (relative paths) |
| Auto-play, 100 games of random moves (`src/autoPlay.test.ts`) | **0 problems**: no crashes, impossible states or broken numbers; 2,858 illegal or unaffordable moves refused with a message |
| Scripted plans in solo mode (`testPlans.test.ts`) | Honest and Greedy match the sheet every month (within 1%) |
| `npm run balance` (1,000 mirror-match games) | first mover wins **51.1%** (target 47–53%) · town fills at **month 11.5** (target 11 or later) · 0 losses · 0 rule problems |
| Browser (production build, 1440×900) | two full games: every screen, all 5 businesses built with the right opening times, every side-panel action, Street Life, End screen, Play again · no console errors |

## Item by item
| # | Item | Status | How it was checked |
|---|---|---|---|
| 1 | New game → 12 months → win/lose → restart | ✅ | Browser playthroughs; ending tests |
| 2 | New random 8×5 town each game | ✅ | `town.test.ts` (200 seeds) |
| 3 | Map: zone, owner, guards, business, bonus/watched tags, "?" tips | ✅ | `view.test.ts`; browser |
| 4 | Buy any free block; recruit | ✅ | `actions.test.ts`; browser |
| 5 | Build all 5 businesses with build time | ✅ | Browser: stall same month, restaurant/bar 1 month, entertainment/gambling 2 months |
| 6 | One fee level; bribe (max 1/month, +50%) | ✅ | `actions.test.ts`; browser |
| 7 | Street Report: town demand + multipliers | ✅ | `screensView.test.ts`; browser |
| 8 | End month: income, salaries, Suspicion, Trust, land, raids, losses | ✅ | `testPlans.test.ts`, `monthRules.test.ts` |
| 9 | Rival follows the Rival-tab rules | ✅ | `rival.test.ts`, `rivalGames.test.ts` |
| 10 | Top bar (rival cash hidden) | ✅ | `view.test.ts`; browser |
| 11 | Side panel tabs (Fight "later") | ✅ | Browser |
| 12 | Month Report | ✅ | `screensView.test.ts`; browser (month 1 checked by hand) |
| 13 | Customer dots (more income = more dots) | ✅ | `streetLifeView.test.ts` (streets only); browser screenshots |
| 14 | Runs in Chrome with no install | ⏳ **needs you** | The production build is ready for any simple web host. For playtests, run `npm run dev` on your laptop. Putting it online is your call. |
| 15 | All numbers from one data file | ✅ | Starting fee level moved to `start.feeLevel` (M9). See "Left in code on purpose" below. |
| 16 | Fixed seed reproduces the game | ✅ | Determinism tests; `?seed=123` |
| 17 | Auto-play 100 games, results vs the sheet | ✅ | Your pass rules: (a) solo plans within 1% ✓, (b) balance 47–53% and town fills at month 11+ ✓ |
| 18 | 10 manual playthroughs | ⏳ **needs people** | Playtest sheet below |
| 19 | First-time player ≤ 30 min | ⏳ **needs people** | Playtest sheet below |

### Left in code on purpose (not tunable numbers)
- **Parts of rules:** "within 1 block" for watched spaces, "shares a side" for bonus spaces, "below ¥0" for bankruptcy, a fair 50/50 coin.
- **The rival's fee choices** (High / Low), and that rule 4 skips gambling dens. These come from the rule texts.
- **The Street Life look** (speed, dots per ¥, colours), in `src/ui/animationSettings.ts` as agreed.
- **Display text** such as "about 25 minutes" on the Title screen.

## Problems found and proposed fixes
No game numbers were changed. Each of these is for you to decide.

1. **A month can start already heading below ¥0.**
   - A Slow month or falling Trust can make month-end cash negative before you do anything. In the auto-play, the random player went bankrupt in 14 of 100 games this way.
   - The engine handles it correctly: moves that make it worse are refused, and moves that help (e.g. raising fees) are allowed. Today, though, the only warning is the red line under the forecast.
   - *Proposal:* also warn on the **Street Report** ("Careful: at this rate you'll end the month at −¥316"). A screen change only, no rule change.
2. **No way to let gang members go.** Once hired, free gang members cost a salary every month for the rest of the game.
   - Together with problem 1, a player who over-hires can't recover.
   - *Options:* keep it (it's a lesson); add a "Dismiss" button (a rule change, which needs your OK); or show "free gang members cost ¥X a month" more prominently. See playtest question (b).
3. **A slow buyer loses to the rival** (also noted in GDD v1.9). In M5, a bot buying one block a month lost all 100 games to the rival. With the coin flip and land boom the rival is still strong.
   - *Playtest question:* is that fair for new players? The rival's `maxActionsPerMonth` could become an Easy mode.
4. **Long business name.** "Street stall / yatai" makes buttons and messages long ("Buy + build Street stall / yatai · ¥2,000").
   - *Proposal:* "Street stall" in the sheet.
5. **The check for "month-end cash ≥ ¥0 while planning" was too strict** (found by the auto-play). It is now checked move by move: an allowed move never makes a below-¥0 month end worse. This was a fix to the test checker, not a game change.

## Playtest sheet (2–3 people, first game, no help)
**Setup.** On your laptop, run `npm run dev` and open the address it prints in Chrome. Give the player the laptop at the Title screen. Say only: "Play one game. Think aloud. I can't help you." Start a timer at **New game**.

**Write down:**
- the time at month 6, and when the End screen appears (target: **30 minutes or less**)
- the result (who won, Net Worth)
- any crash, freeze or screen that looks wrong: write the month and what they clicked (this also counts toward the "10 manual playthroughs" box)
- where they stop and look lost for more than ~10 seconds
- whether they open How to play, and when

**Watch for:**
- **(a) Negative cash.** When the top bar shows cash below ¥0 during planning, do they think they're bankrupt? Do they notice the grey "¥… left this month" line?
- **(b) Idle gang members.** Do they leave free gang members idle without noticing the salary cost? Do they ever look at the Salaries line in the forecast?
- Do they find the Block panel (clicking a block) without being told?
- Do they read the Street Report's demand, and does it change what they build?
- Do they notice the land boom (prices rising) and the coin flip result?
- Do they watch Street Life or skip it?
- Do they use bribes and fees, or ignore the Police and Fees tabs?

**Ask afterwards:**
1. What were you trying to do? What was your plan?
2. Was anything confusing? What would you rename?
3. Did the rival feel fair?
4. Did a raid, or the risk of one, ever worry you?
5. Would you play again? What would you try differently?
