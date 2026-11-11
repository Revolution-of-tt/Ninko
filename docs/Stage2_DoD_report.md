# Ninkyō Stage 2 — Definition of Done report (S1)
*Nov 10, 2026 · data v13 · GDD v3.0 · checked against docs/Stage2_Definition_of_Done.md (v1) · started in S1, continued in S2 and S3*

## Summary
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
Not started. The engine records what S2 needs (free gang members per month, the fight log).

## Screens (milestone S3)
Not started. Only the disabled "Fight · S3" tab.

## Quality
| Item | Status |
|---|---|
| `npm test` and `npm run build` pass; all Stage 1 tests still pass | ✅ |
| No rival cash shown anywhere (fight panels included) | S3 (unchanged so far: no new screens) |

## Playtest (after S3)
Not started.
