# Ninkyō Stage 2 — Definition of Done report (S3)
*Nov 10, 2026 · data v13 · GDD v3.0 · checked against docs/Stage2_Definition_of_Done.md (v1) · S1, S2 and S3 done; playtest next*

## Summary
**S3 (fight screens): all 8 Screens boxes and both Quality boxes pass.** A full 18-month game was played in the browser with **seed 1** (`http://localhost:5173/?seed=1`): your raid in month 4 won, the rival raided you in months 8 and 11 (won) and 16 (held). Only the Playtest boxes are left (they need people).

**S2 (rival fights + balance): both Rival boxes pass; every balance line equals the design sims.** See "Rival (milestone S2)" below.

**S1 (fight engine): all 12 Rules boxes pass**, one of them only on the engine side (the Fight panel that shows the win chance comes in S3). The Rival boxes are for S2 and the Screens boxes for S3. Stage 1 still passes in full: every Stage 1 test passes, the scripted plans match the sheet with fights on and off, and `npm run balance` gives the Stage 1 numbers.

| Check | Result |
|---|---|
| `npm test` | 387 tests pass (301 from Stage 1, plus new fight, data and "fights off" tests) |
| `npm run build` | passes |
| Scripted plans (`testPlans.test.ts`), run twice: data file as is, and `fights.enabled = false` | both match the sheet every month within 1%: Honest ¥197,245 (no raid), Greedy ¥178,294 (raid in month 16, gambling den) |
| Fights off vs fights on with no orders (`fights/fightsOff.test.ts`) | 30 full games (coin flip, rival, random demand) give exactly the same game, byte for byte |
| Auto-play, 100 games × 18 months (`src/autoPlay.test.ts`) | random moves incl. Fight, Cancel, Guard, plus random legal fight orders for **both** families: **670 fights (302 won), 7 cancelled, 0 rule problems, 0 crashes** |
| `npm run balance` (2,000 games, the rival doesn't fight until S2) | varied habits **48.9%** (Stage 1: 48.9%) · identical bots 17.9% (Stage 1: 17.9%) · town 90% owned month 12.4, full month 13.0, Empty spaces all owned 11.7 · 0 losses · 0 rule problems |
| Browser | only change: a disabled "Fight · S3" tab; no console errors |

## Rules (engine, milestone S1)
| # | Item | Status | How it was checked |
|---|---|---|---|
| 1 | All fight numbers come from the data file's `fights` section; nothing typed into the code | ✅ | `fightData.test.ts` (types + checker for every field, incl. `fights.rival` and the rules text); search of `src/engine/fights/` for numbers. `fights_stage2` and `rival.stage2FightRules` are typed but never read |
| 2 | `fights.enabled = false` = exactly Stage 1 (plans within 1%, same balance numbers) | ✅ | `testPlans.test.ts` both ways, `fightsOff.test.ts`, `npm run balance` 48.9% |
| 3 | Order 1 fight a month from month 3; hire missing ones (¥300 + first salary = ¥400); ¥200 per fighter now; ordered fighters can't be used by other moves | ✅ | `orderFight.test.ts` (paying, hiring, refusals, staffing/buying/dismissing refused or hiring instead, fighters still defend at home) |
| 4 | Only valid targets; everything else refused with a clear reason | ✅ | `targets.test.ts` (HQ, Empty space, waiting for staff, under construction, closed, unguarded, own block, nobody's block, `townTargets` off) |
| 5 | Defense and win chance follow §11.2, counted when the fight resolves; the same numbers shown before confirming | ✅ engine · S3 screen | `targets.test.ts`: bar with 1 free → Defense 3.5, 4 attackers 41.75%, 6 attackers 61.7%; den with 1 free → 5.5, 10 attackers 64.5%; den with 0 free → 4, 7 attackers 63%. `winChance()` is the one function the Fight panel will use |
| 6 | Fights resolve at End month before the month results, first mover's first, one seeded roll each | ✅ | `resolveFights.test.ts` (order, determinism, exactly one roll per real fight, no roll when cancelled) |
| 7 | Cancelled fights refund the ¥, cost no Suspicion or Trust, don't count | ✅ | `resolveFights.test.ts` (target converted; fighters lost in the first fight → "no fighters left"); `targets.test.ts` (cancelled fights don't raise the next fight's Suspicion) |
| 8 | Losses for good, round half up, free ones first, then staff/guards (business → "Ready · needs N"; Village/Shops → unguarded) | ✅ | `resolveFights.test.ts` (won 6 vs bar: 1 / 2; lost 4 vs bar: 2 / 1; Village guard lost at 0.5 → unguarded); this month's salary stays paid, the defender keeps income already paid |
| 9 | Won raid closes the target for the next 2 paydays (reopens N+3); no income, Suspicion, monthly Trust or block effect; police can't raid it; converting ends it; still in Net Worth | ✅ | `closure.test.ts` (raid in month 3 → closed 4–5, open 6; the raid month still counts; police raid skips the closed den; closed Village: no fee and no −1; closed Shops: no rent and no +5%; convert/sell end it) |
| 10 | Loot = the target's line from this month's payday (after Trust); defender's cash untouched | ✅ | `closure.test.ts` (Busy demand, Trust 80) |
| 11 | Costs at month end: +20 / +30 / +40…, Trust −4, −10 more for a Village, −2 more next to a Village; defender +5; no watched ×1.5 | ✅ | `targets.test.ts`, `resolveFights.test.ts` (Village raid −14, rising 20/30/40, watched target still +20, fight Suspicion can trigger the police raid) |
| 12 | Rule tests for every line, plus auto-play 100 × 18 months with random legal fights for both families: 0 problems, 0 crashes | ✅ | the files above; `autoPlay.test.ts` with new fight checks in `checkInvariants` (no closed or unguarded block earns, no negative gang members, reserved fighters never used elsewhere, losses never above who fought) |

**Also built (needed by the rules above):** re-guarding an unguarded Village/Shops block (`reguardAction`: free or hired guard, the fee/rent pays at once, `closure.test.ts`), cancelling an order during planning (`cancelFightOrder`: refunds the ¥ per fighter, hired gang members stay), and each family's free gang members at every month end (`freeHistory`, for the rival's war chest in S2).

**Rules confirmed by the designer during S1 (Nov 10):** an unguarded Village/Shops block works like a closed one (no fee/rent, no −1 Suspicion, no +5%, no fee Trust) until guarded again · cancelling refunds only the ¥ per fighter · in the raid month the target is still open (its Suspicion counts and that month's police raid can still take it).

## Rival (milestone S2)
| # | Item | Status | How it was checked |
|---|---|---|---|
| 1 | The rival follows `fights.rival`: strike back (≥ 50%), raid when you have ≤ 1 free (≥ 60%, worth ≥ ¥8,000, gain ≥ 1.5× cost), war chest = your lowest free count over the last 2 months (max 5, min 1 from month 3), dismisses above it, never raids Villages/Shops, Trust floor 40, Suspicion limit 70 | ✅ | `fights/rivalFights.test.ts` (no raid when you have 2 free; raids your den with 0 or 1 free; skips a bar worth < ¥8,000; never raids Village/Shops; strikes back the month after you hit it, not after a cancelled fight; Trust floor; Suspicion + 10 × fights started; reserve after prep and hires; hires shown as a recruit) and `fights/warChest.test.ts` (chest size; hires up to it within its reserve and holds it back from its economy moves; dismisses above it; "hire 5, rival matches, dismiss": it holds 5 for at most 2 months and is back to 1 the month after you dismiss; guards back; restaffs only once a closed business reopens; same fight step moving first or second) |
| 2 | The rival's order is never shown before Street Life; its free gang members are always visible | ✅ engine · S3 screen | the order is kept in `fightOrders`, never in the month log (only its hires show, as "Recruited"); the rival panel's free count is an S3 screen item |
| — | `npm run balance` with fights on (varied habits, 2,000 games) | ✅ | see the table below |

**`npm run balance` (S2, fights on, both families use the rival rules incl. fights):**

| Check | Pass | Game engine | Design sims |
|---|---|---|---|
| First mover wins | 47–53% | **50.5%** ✅ | 50.5% |
| Fights per game | 2.5–3.5 | **2.96** ✅ (88% of games have one) | 2.96 |
| Police raids per family | ≤ 0.6 | **0.39** ✅ | 0.39 |
| Bankruptcies | ≤ 1% | **0.0%** ✅ | 0% |
| Share of fights in months 13–18 | info | 34% | 34% |
| Raid targets | info | entertainment venues 81%, gambling dens 19%, bars < 1% | mostly venues and dens |
| Town 90% owned | info | month 13.5 | ~13.5 |
| Empty spaces 90% owned | info | month 11.8 | — |
| Identical bots, first mover | info | 28.2% | — |

Also: 0 rule problems in 4,000 balance games; auto-play 100 games (rival fighting by its rules, random player fights) 0 rule problems; all tests pass.

**Rules confirmed by the designer during S2 (Nov 10):** Suspicion limit = current Suspicion + 10 × fights it started > 70 → no raid · the rival restaffs a business that lost staff only when it reopens · any raid plan must leave 2 months of salaries after prep and hires.

**Found while building (for the designer, nothing changed):**
- *Before month 3 the war chest is 0,* so the rival dismisses its 2 starting free gang members in month 1 (same as the design sims). If it also built an entertainment venue in month 1, it must then hire all 3 staff (¥1,200) in month 3 instead of 1.
- *Auto-play:* the rival went **bankrupt in 3 of 100 games** against the random player. In all 3 the rival was nearly broke with an unstaffed venue (above) and the random player raided its Villages (guard lost → ¥400 to put back, fee lost). Mirror games: 0 bankruptcies in 2,000. A human could try this on purpose (each Village raid costs them 14 Trust). Levers if playtests show it: no dismissing before `fights.firstMonth`, or keep enough free gang members to staff a business opening next month.

## Screens (milestone S3)
| # | Item | Status | How it was checked |
|---|---|---|---|
| 1 | Rival panel: gang members working / total and **free**; highlight when free jumps | ✅ | `fightViews.test.ts` ("+N this month"); browser (top bar "4/6 · 2 free", chip after the rival hired) |
| 2 | Block panel on a rival block: **Raid…** for valid targets, a short reason when not | ✅ | `fightViews.test.ts`; browser (E3 Raid…, "You've already ordered a fight this month.") |
| 3 | Fight panel: Defense breakdown, fighter slider with hire, **Win chance now**, costs (incl. "Suspicion +30 (your 2nd fight)" and Trust extras), loot estimate, expected losses, "Secret until Street Life · they may still hire" | ✅ | `fightViews.test.ts` (bar 3.5: 42% amber / 62% green; Village −14; near Village −6; hire text; loot without the rival's Trust); browser seed 1 month 4: "3 staff + 1.5 × 1 free = 4.5", 8 fighters 63%, "Trust −4 −2 next to a Village (= −6)", "loot about ¥4,680" (real loot ¥4,736) |
| 4 | Street Life: a short fight moment on the target block and a result banner | ✅ | `fightViews.test.ts` (fights first, customers after); browser: ⚔ moment on E3 and E1, banners "Raid on E3: WON · loot ¥4,736 · Entertainment venue closed until month 7 · you lost 2, they lost 2" and "Rival raid on your Entertainment venue (E1): THEY WON …"; Skip works |
| 5 | Month Report: a Fight card for both families + Suspicion/Trust why-lines | ✅ | browser month 4: Fight card, "Trust 47 → 41 · −6 raid", "Suspicion 0 → 20 · … +20 raid"; month 8: "+5 raided" |
| 6 | Map tiles: "Closed · until month N"; "Ready · needs N" after lost staff; unguarded Village/Shops marked with a **Guard** button | ✅ | `fightViews.test.ts`; browser (E3 "Ready · needs 3 · Closed · until month 7"; the rival restaffed it only when it reopened). Guard: tests only (no Village was raided in the seed-1 game) |
| 7 | Gang tab: lost-in-fights count and "1 free gang member = +1.5 Defense" · Police tab: fights this game and the next fight's Suspicion | ✅ | browser (Police: "Your fights this game: 0 · next fight +20 Suspicion" before the first raid); Gang tab by test run in auto-play |
| 8 | `docs/screens.md` updated | ✅ | new "Stage 2: fights" section |

**Also:** the Fight tab (replaces "Fight · S3") lists your order with Cancel and every fight this game; the plan area shows the order with Cancel (browser: Cancel refunded ¥1,600, the 8 hired gang members stayed, re-ordering cost ¥1,600); your raid target is marked "⚔ Raid ordered" on your map only; a closed business is left out of "Ready to open" and "Staff all" until it reopens. GDD §19 questions 11–15 were added to the playtest sheet in `docs/Stage1_DoD_report.md`.

## Quality
| Item | Status |
|---|---|
| `npm test` and `npm run build` pass; all Stage 1 tests still pass | ✅ |
| No rival cash shown anywhere (fight panels included) | ✅ (the top bar shows "hidden"; the Fight panel's loot estimate leaves out the rival's Trust; the rival's order is never shown before Street Life, `fightViews.test.ts`) |

## Playtest (after S3)
Not started.
