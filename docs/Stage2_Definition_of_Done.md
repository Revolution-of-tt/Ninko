# NINKYŌ 任俠 — Stage 2 Definition of Done (v1: Raid)
*Nov 10, 2026 · Based on GDD v3.0 and Numbers sheet v13 (data/game-data.json v13, `fights` section) · Stage 1's Definition of Done (v6) stays valid: Stage 2 must not break any Stage 1 box.*

Stage 2 v1 adds **fights (Raid only)**: hard decisions, visible rival strength, big moments. Takeover, event cards, adjacency and upgrade cards come only after this is playtested.

## Decisions for Stage 2 v1
| Decision | Choice |
|---|---|
| Fight type | **Raid only** (Takeover later) |
| Targets | Open businesses, guarded Village and Shops blocks (GDD §11.1) |
| Defense | Staff/guards + **1.5** × the defender's free gang members |
| Losses | **For good**, free gang members first |
| Repeat fights | **Rising Suspicion** (+20, +30, +40…), no cooldown |
| Balance check | Varied-habits mirror matches **with fights on** (first mover 47–53%) |
| Visuals | Placeholder (same style as Stage 1) |

## Stage 2 is done when…

### Rules (engine, milestone S1)
- [ ] All fight numbers come from the data file's **`fights`** section; nothing typed into the code
- [ ] With `fights.enabled = false` the game is **exactly Stage 1** (scripted plans within 1%, same `npm run balance` numbers)
- [ ] You can **order 1 fight per month** from month 3: target, number of fighters (hire missing ones at ¥400), ¥200 per fighter paid now; ordered fighters can't be used by other moves that month
- [ ] Only **valid targets** can be raided (open businesses; guarded, not-closed Village/Shops); everything else is refused with a clear reason
- [ ] **Defense and win chance** follow GDD §11.2 and are counted when the fight resolves; the same numbers are shown before confirming
- [ ] Fights resolve at End month **before** the month results, **first mover's first**, one seeded roll each; same seed + same moves = same fights
- [ ] **Cancelled** fights (target gone, no fighters left) refund the ¥ and cost no Suspicion or Trust, and don't count as a fight
- [ ] **Losses** are permanent and rounded half up; the defender's free gang members go first, then the target's staff/guards (business → "Ready · needs N"; Village/Shops → unguarded until guarded again)
- [ ] A **won raid** closes the target for the next 2 paydays (reopens month N+3), with no income, Suspicion, monthly Trust or block effect while closed; police can't raid it; converting ends the closure; it stays in Net Worth
- [ ] **Loot** = the target's line from this month's payday (after Trust); the defender's cash is untouched
- [ ] **Costs** at month end: attacker Suspicion +20 / +30 / +40… (counts fights it started), Trust −4, −10 more for a Village, −2 more next to a Village; defender Suspicion +5; no watched ×1.5
- [ ] Rule tests for every line above, plus auto-play of 100 games × 18 months with random legal fights for both families: **0 rule problems, 0 crashes**

### Rival (milestone S2)
- [ ] The rival follows `fights.rival`: strike back (≥ 50%), raid when you have ≤ 1 free (≥ 60%, worth ≥ ¥8,000, gain ≥ 1.5× cost), war chest = your lowest free count over the last 2 months (max 5, min 1 from month 3), dismisses above it, never raids Villages/Shops, Trust floor 40, Suspicion limit 70
- [ ] The rival's fight order is never shown before Street Life; its free gang members are always visible
- [ ] **`npm run balance` with fights on** (varied habits, 2,000 games), next to the design sims (Sim Report v11.1):

| Check | Pass | Design sims |
|---|---|---|
| First mover wins | 47–53% | 50.5% |
| Fights per game | 2.5–3.5 | 2.96 |
| Police raids per family | ≤ 0.6 | 0.39 |
| Bankruptcies | ≤ 1% | 0% |
| Share of fights in months 13–18 | info | 34% |
| Raid targets (venue / den / bar…) | info | mostly venues and dens |

### Screens (milestone S3, GDD §23 "v3.0 additions")
- [ ] **Rival panel** shows its gang members working / total and **free** (highlight when free jumps)
- [ ] **Block panel** on a rival block: **Raid…** for valid targets, a short reason when not
- [ ] **Fight panel:** Defense breakdown, fighter slider with hire, **Win chance now**, costs (incl. "Suspicion +30 (your 2nd fight)" and Trust extras), loot estimate, expected losses, "Secret until Street Life · they may still hire"
- [ ] **Street Life:** a short fight moment on the target block and a result banner (won/lost, loot, closed until month N, lost on each side)
- [ ] **Month Report:** a Fight card for both families + Suspicion/Trust why-lines
- [ ] **Map tiles:** "Closed · until month N"; "Ready · needs N" after lost staff; unguarded Village/Shops marked with a **Guard** button
- [ ] **Gang tab:** lost-in-fights count and the "1 free gang member = +1.5 Defense" hint · **Police tab:** fights this game and the next fight's Suspicion
- [ ] `docs/screens.md` updated

### Quality
- [ ] `npm test` and `npm run build` pass; all Stage 1 tests still pass
- [ ] No rival cash shown anywhere (fight panels included)

### Playtest (after S3)
- [ ] 3 players including a first-time player: **first game ≤ 45 minutes** without help, no crash
- [ ] Every player saw at least one fight and could explain why they won or lost it
- [ ] Notes answer GDD §19 Q11–15 (fights big or noise? one free gang member understood? rising Suspicion clear? Village raids? rival fair?) and how months 13–18 felt
