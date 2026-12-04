# Ninkyō — Stage 2 Build Plan (fights, Raid v1)
*Nov 10, 2026 · GDD v3.0 · data v13 · Stage 2 Definition of Done v1 · to be appended to `ninkyo-game/docs/build-plan.md` by Claude Code in S1*

3 milestones, done **in order**. Each ends with something you can check. Engine first (rules, tested), then the rival, then screens. Prompts: `Design/Ninkyo_ClaudeCode_Prompt_S1/S2/S3_2026-11-10.md`.

**Start of every session, paste:**
> Read CLAUDE.md and docs/build-plan.md. We're on milestone S_. Show me your plan before changing anything.

---

## S1 · Fight engine + tests
**Goal:** every fight rule from GDD v3.0 §11 works in the engine, with tests; nothing changes when fights are off.
**You'll see:** `npm test` lists new fight tests (ordering, valid targets, defense/win chance, cancel, losses, closure, loot, costs, rising Suspicion, re-guarding) and the "fights off = Stage 1" test; auto-play with random fights shows 0 rule problems. In the browser nothing changes yet (no Fight screen), except a disabled "Fight · S3" tab.
**Check:** `npm test`, `npm run build`, `npm run balance` (rival doesn't fight yet, so the numbers equal Stage 1: 48.9%).

## S2 · Rival fights + balance
**Goal:** the rival fights by `fights.rival` (strike back, raid when you're weak, war chest, dismiss); balance with fights on matches the design sims.
**You'll see:** `npm run balance` prints first-mover %, fights per game, police raids, bankruptcies, fights by month and raid targets, next to the designer's numbers.
**Check:** varied habits 47–53% (design 50.5%), fights per game 2.5–3.5 (design 2.96), police raids ≤ 0.6 per family (0.39), bankruptcies ≤ 1% (0%).

## S3 · Fight screens
**Goal:** play fights in the browser (GDD §23 "v3.0 additions").
**You'll see:** Raid… on rival blocks, the Fight panel with "Win chance now", a fight moment and result banner in Street Life, a Fight card in the Month Report, "Closed · until month N" badges, the rival's free gang members in the rival panel.
**Check:** a full game in the browser with at least one fight each way; `npm test` + `npm run build`.

**After S3:** playtest with 3 people (first-time player ≤ 45 min, at least one fight each, GDD §19 Q11–15), then decide on Takeover, event cards, adjacency and upgrade cards.
