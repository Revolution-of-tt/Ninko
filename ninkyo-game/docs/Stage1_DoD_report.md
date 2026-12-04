# Ninkyō Stage 1 — Definition of Done report (R3)
*Nov 9, 2026 · data v12 · GDD v2.4 · checked against docs/Stage1_Definition_of_Done.md (v6)*

## Summary
**25 of 28 boxes pass. 3 need you:** hosting or a laptop for players, 10 manual playthroughs, and the first-time-player test.

| Check | Result |
|---|---|
| `npm test` | 301 tests pass |
| `npm run build` | passes |
| Auto-play, 100 games of 18 months with random moves incl. Sell, Convert, Staff (`src/autoPlay.test.ts`) | **0 rule problems** |
| Scripted plans in solo mode (`testPlans.test.ts`) | Honest (¥197,245, no raid) and Greedy (¥178,294, raid in month 16, gambling den) match the sheet every month within 1% |
| No money loops within a month (`landActions.test.ts`, `convertStaff.test.ts`, `blockEffects.test.ts`) | every order of buying and selling mixed bonus and watched spaces loses cash; buying and selling Empty spaces around Village and Shops purchases never beats just buying those; buy + stall + sell is refused; converting there and back loses cash |
| `npm run balance` (2,000 mirror-match games) | **varied habits: first mover wins 48.9%** (target 47–53%; designer 48.9%) · whole town full at **month 13.0** in 100% of games (designer ~13) · Empty spaces all owned at **month 11.7** (target 11 or later; designer ~11.8) · town 90% owned at **month 12.4** (target 12 or later) · 0 losses · 0 rule problems · 0.86 dens, 1.21 venues, 1.62 converts per family · identical bots 17.9% (info only) |
| Browser (dev build, seed 5) | one full 18-month game driven by script: coin flip, Street Report "Ready to open" and Staff, Sell, "No buying land after a sale", Convert with costs and opening month, Month Report lines, Gang note, Property tab, 18-bar End screen, Play again · no console errors. R3 (one month played by script): Village and Shops "?" tips and Block panel lines, slower Village and Shops prices, cash rising at once on buying Shops, Police tab hint, Month Report "−3 villages" and "×1.05 shops", two-rate land boom line; no console errors |

**Tested only by automatic tests, not clicked in the browser:** "Staff all", the Staff button in the Block panel, a non-empty "Waiting for staff" list, and the payday warning's "or sell land" wording.

## Item by item
| # | Item | Status | How it was checked |
|---|---|---|---|
| 1 | New game → 18 months → win/lose → restart | ✅ | Browser, seed 5 |
| 2 | New random 8×5 town each game | ✅ | `town.test.ts` (200 seeds) |
| 3 | Map: zones, owners, tags, "?" tips, "Ready · needs N", sale value on own Empty spaces | ✅ | `view.test.ts`, `ownBlockView.test.ts`; browser |
| 4 | Buy any free block (Empty spaces need no guard); recruit | ✅ | `actions.test.ts`; browser |
| 5 | Payday at the start of the month; staffing pays at once; selling and converting keep income already paid | ✅ | `payday.test.ts`, `landActions.test.ts`; browser |
| 6 | Dismiss free gang members | ✅ | `payday.test.ts`; auto-play |
| 7 | Payday warning; Bankrupt if still below ¥0 (text now adds "or sell land") | ✅ | `payday.test.ts`, `ownBlockView.test.ts` (browser check from Nov 8; wording by test) |
| 8 | Build all 5 businesses; they hire nobody while building (stall staffed as built) | ✅ | `convertStaff.test.ts`, scripted plans; browser (stall, bar, restaurant) |
| 9 | **Staffing** | ✅ | `convertStaff.test.ts`; browser (Street Report button) |
| 10 | **Selling** (incl. the three GDD v2.3 fixes; rival never sells) | ✅ | `landActions.test.ts`, `rivalV10.test.ts`; browser |
| 11 | **Converting** | ✅ | `convertStaff.test.ts`; browser |
| 12 | One fee level; bribe | ✅ | `actions.test.ts` |
| 13 | Street Report: town demand + multipliers | ✅ | `screensView.test.ts`; browser |
| 14 | End month incl. raids and Net Worth at sale value | ✅ | `testPlans.test.ts`, `monthRules.test.ts`, `landActions.test.ts` |
| 15 | Rival incl. v10 rules (convert minimum 4 months) | ✅ | `rival.test.ts`, `rivalV10.test.ts` |
| 16 | Top bar (rival cash hidden) | ✅ | `view.test.ts`; browser |
| 17 | Side panel tabs | ✅ | Browser |
| 18 | Month Report incl. "Land boom: your empty spaces +¥X", Sold / Converted | ✅ | `ownBlockView.test.ts`; browser |
| 19 | Customer dots (only open businesses) | ✅ | `streetLifeView.test.ts`; dots come from the month's income list, which only has open businesses |
| 20 | Runs in Chrome with no install | ⏳ **needs you** | The production build is ready for any simple web host. For playtests, run `npm run dev` on your laptop. |
| 21 | All numbers from one data file | ✅ | New sections are validated in `src/data/validate.ts` and read from the file |
| 22 | Fixed seed reproduces the game | ✅ | Determinism tests; `?seed=123` |
| 23 | Auto-play and pass rules (v6): (a) scripted plans, (b) balance + all Empty spaces owned at 11+ + town 90% owned at 12+, (c) no in-month cash loops, (d) 0 rule problems | ✅ | See the table above: (b) first mover 48.9%, Empty spaces month 11.7, town 90% month 12.4 |
| 24 | 10 manual playthroughs | ⏳ **needs people** | Playtest sheet below |
| 25 | First-time player ≤ 40 min | ⏳ **needs people** | Playtest sheet below |
| 26 | Block panel: buy, build, guards, staff, sell, convert | ✅ | `ownBlockView.test.ts`; browser (Staff via Street Report) |
| 27 | Street Report + ready to open | ✅ | `ownBlockView.test.ts`; browser |
| 28 | End screen: chart over 18 months, Play again | ✅ | `ownBlockView.test.ts`; browser |

### Left in code on purpose (not tunable numbers)
- **Parts of rules:** "within 1 block" for watched spaces, "shares a side" for bonus spaces, "below ¥0" for bankruptcy, a fair 50/50 coin.
- **The rival's fee choices** (High / Low), and that rule 4 skips gambling dens. These come from the rule texts.
- **The Street Life look** (speed, dots per ¥, colours), in `src/ui/animationSettings.ts` as agreed.
- **Display text** such as "about 40 minutes" on the Title screen.

## Problems found and proposed fixes
No game numbers were changed. Problems 1, 2 and 4 are solved. Problem 3 is still for you to decide after the playtests. Problem 6 (R2) was solved with your approval. Problem 7 (R3) was solved by Definition of Done v6.

1. ✅ **Solved: a month can start already heading below ¥0.**
   - In the M9 auto-play, the random player went bankrupt in 14 of 100 games this way.
   - *Solved by:* payday at the start of the month, plus a payday warning on the Street Report and the End month button (GDD v2.1 §6.1). See items 20 and 22.
2. ✅ **Solved: no way to let gang members go.**
   - *Solved by:* Dismiss in the Gang tab, for free gang members only. This month's salary comes back; the recruit cost doesn't. See item 21 and playtest question (b).
3. **A slow buyer used to lose to the rival.** In the design sims for v2.2 a one-block-a-month buyer now wins 47.5% (GDD §18).
   - *Playtest question:* does the rival feel fair for new players? The rival's `maxActionsPerMonth` could become an Easy mode.
4. ✅ **Solved: long business name.**
   - *Solved by:* the business is now called "Street stall" in the sheet (data v9).
5. **The check for "month-end cash ≥ ¥0 while planning" was too strict** (found by the auto-play). It is now checked move by move: an allowed move never makes a below-¥0 month end worse. This was a fix to the test checker, not a game change.
6. ✅ **Solved: two money loops in the v2.2 selling rules** (found in R2).
   - *Solved by:* the three selling fixes in GDD v2.3 §6.5. One small trick remains on purpose: buying cheap land just before selling an old block gets that sale about ¥150 more, once per block.
7. ✅ **Solved: the town filled earlier than the checklist's target** (found in R3).
   - *What happened:* with the 3% boom, Village and Shops blocks get bought sooner, so the whole town reaches 90% owned at month 12.4. Pass rule (b) of box 23 asks for month 13 or later. The game matches your design numbers (full ~month 13), so this is the target being out of date or a pacing point, not a bug.
   - *Solved by:* Definition of Done v6 corrects the target: all Empty spaces owned at month 11 or later, whole town 90% owned at month 12 or later. The game gives 11.7 and 12.4. Pacing is tuned only if playtesters say months 13–18 are dull (playtest question (e)). No numbers were changed.

## Playtest sheet (2–3 people, first game, no help)
**Setup.** On your laptop, run `npm run dev` and open the address it prints in Chrome. Give the player the laptop at the Title screen. Say only: "Play one game. Think aloud. I can't help you." Start a timer at **New game**.

**Write down:**
- the time at months 6 and 12, and when the End screen appears (target: **40 minutes or less**)
- the result (who won, Net Worth)
- any crash, freeze or screen that looks wrong: write the month and what they clicked (this also counts toward the "10 manual playthroughs" box)
- where they stop and look lost for more than ~10 seconds
- whether they open How to play, and when

**Watch for:**
- **(a) Payday.** Do they understand payday, and notice the payday warning?
- **(b) Idle gang members.** Do they leave free gang members idle without noticing the salary cost? Do they ever look at the Salaries line in the Payday box? Do they find Dismiss?
- Do they find the Block panel (clicking a block) without being told?
- Do they read the Street Report's demand, and does it change what they build?
- Do they notice the land boom (prices rising) and the coin flip result?
- Do they watch Street Life or skip it?
- Do they use bribes and fees, or ignore the Police and Fees tabs?
- **(c) Ready to open.** Do players notice "Ready to open", or do businesses sit unstaffed?
- **(d) Sell and Convert.** Do they sell or convert? Do they understand why Net Worth rises when anyone buys land?
- **(e) The second half.** Does the second half stay interesting once the town is full?
- **(f) Village and Shops.** Do players notice the Village and Shops effects?

**Stage 2 fights (GDD v3.0 §19, questions 11–15).** Write down every fight (month, who raided what, won/lost) and the first-game time (target **45 minutes or less** with fights):
- **(g) Q11 · Big moments or noise?** Are fights big moments, or noise? About 3 a game: too many, too few?
- **(h) Q12 · One free gang member.** Does a first-time player understand that one free gang member protects them? Is being raided twice a game harsh?
- **(i) Q13 · Rising Suspicion.** Is rising Suspicion clear before confirming ("Suspicion +30 (your 2nd fight)")? Do players bribe to keep fighting?
- **(j) Q14 · Villages.** Does anyone raid a Village, and does the Trust hit feel fair?
- **(k) Q15 · A fair rival?** Does the rival feel fair in fights (it strikes back, it raids only when you're weak)? Could the player explain why they won or lost each fight?
- Also note (designer, after S2): does anyone keep raiding the rival's Villages, and does a nearly broke rival go bankrupt from it? (Possible fixes kept for later: no rival dismissing before month 3, or keeping enough free gang members to staff a business opening next month.)

**Ask afterwards:**
1. What were you trying to do? What was your plan?
2. Was anything confusing? What would you rename?
3. Did the rival feel fair?
4. Did a raid, or the risk of one, ever worry you?
5. Would you play again? What would you try differently?
