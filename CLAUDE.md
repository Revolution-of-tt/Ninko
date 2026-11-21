# CLAUDE.md — Ninkyō 任俠 (Stage 2)
*Version: Nov 10, 2026 (v4: Stage 2 fights, GDD v3.0, data v13 with a `fights` section)*

Read this first, every session.

## What we're building
**Ninkyō** is a single-player, turn-based management game in the browser. You are the boss of a yakuza family in Showa-era Japan (1950s–60s). Over **18 months** you buy (and sell) blocks in a random 8×5 town, hire gang members, build and convert businesses and race a rival family to the higher **Net Worth**, without making the townspeople suffer (Trust).

**Stage 1 is finished** (playable, tested, committed). We are now building **Stage 2: fights (Raid only)**, in milestones S1 (fight engine), S2 (rival fights + balance) and S3 (screens). Still placeholder visuals, no sound.

## Sources of truth (in this order)
1. `data/game-data.json` — **every number** in the game. Exported from the designer's numbers sheet (v13). Fights read the **`fights`** section only (`fights_stage2` and `rival.stage2FightRules` are old Stage 1 placeholders: keep them in the types so the file loads, never read them in code).
2. `docs/GDD_v3.0.md` — the rules (current version). For Stage 2: "What changed in v3.0", §10 (rival fight behaviour), **§11 (fights)**, §12–13, §14.1, §18 (Stage 2 block), §22 (month order) and §23 ("v3.0 additions"). Older GDD files in docs/ are history only.
3. `docs/Stage2_Definition_of_Done.md` — the checklist that decides when Stage 2 is finished. `docs/Stage1_Definition_of_Done.md` stays valid: Stage 2 must not break any Stage 1 box.
4. `docs/screens.md` — layout and flow of the screens.
5. `docs/build-plan.md` — milestones, in order. Work on one milestone at a time.
6. `docs/test-plans.json` — scripted 18-month plans with the sheet's month-by-month results (economy only, no fights).
7. Reference only: the designer's simulation copy of the engine in `../Simulations/v11_sim/` (outside this repo). **`src/engine/fights.ts` is how every fight rule was tested** (ordering, defense, win chance, losses, closure, loot, cancel, rising Suspicion, rival fight rules, war chest). Read it for exact behaviour if you can open it; never import from it or copy it into this repo. If you can't open it, GDD §10–§11 is enough.

If these disagree, or something is unclear, **stop and ask** instead of guessing. Never change game rules on your own.

## Tech stack
- **Vite + React + TypeScript**, runs in Chrome on a laptop. No backend, no accounts, no saving.
- **Vitest** for tests.
- Plain CSS (CSS modules or one stylesheet). No UI kit. Font: Inter.
- No new dependency without saying why first.

## Architecture rules
- `src/engine/` — **pure game logic in TypeScript.** No React, no DOM, no `Math.random()`. Deterministic: the same seed and the same player actions always give the same game. One seeded random generator passed in, never global.
- `src/ui/` — React components. **UI never contains game rules or numbers**; it calls engine functions and shows state.
- `src/data/` — loads and types `data/game-data.json`. **Never hard-code a game number** (prices, income, thresholds, fight values…). If a number is missing from the data file, ask.
- Game state is one plain object; actions are functions `(state, action) => newState` that validate and return an error message instead of throwing for illegal moves.
- Keep files small (under ~300 lines). One responsibility per file. Fight logic gets its own files (e.g. `src/engine/fights/…`).
- **`fights.enabled = false` must give exactly the Stage 1 game** (scripted plans, balance numbers). Keep a test for that.

## Words to use (players see these)
Village (not homes) · Shops · Empty space (not lot) · HQ · Station · Shrine · Police box · **Gang members** (not members/units) — shown as "working / total · free" · **Salaries** (not upkeep) · **Suspicion** (not heat) · Trust · Net Worth · Bonus space · Watched space · Street Report · Month Report · **Sell** · **Convert** · **Staff** / "Ready · needs N" · Agent fee · Demolition. **Stage 2:** **Attack** (a gang fight, on every button, panel, banner, report and error: "Attack…", "Attack on D2: WON", "+30 attack"; since v3.1, was "Raid") · "**Police raid**" only for the police · **Fight** · **Defense** · **Win chance** · **Lost** (gang members lost in a fight; never "killed", "dead" or "injured") · **Closed · until month N** · **Loot**. Money is ¥ with thousands separators (¥12,000).

## Key rules (summary — the GDD wins if different)
*Stage 1 rules are unchanged; see GDD v3.0 §4–§10, §14, §22. The rival never dismisses in Stage 1; with fights on it dismisses free gang members above its war chest.*
- Turn = 1 month, **18 months**. Order: Payday → (rival turn, if it moves first) → Street Report → Plan → End month → (rival turn, if it moves second) → **fights resolve** → Street Life → month results (Suspicion, police raid, Trust, land, Net Worth) → Month Report.
- **Fights (GDD §11, data `fights`):**
  - Only **free** gang members fight. 1 fight per month per family, from `firstMonth` (3). No other limit.
  - **Order** during planning: target + number of fighters (hire missing ones). Pay `prepCost` per fighter now. Ordered fighters stay free (they still defend) but can't be used by other moves this month. **Secret** until Street Life.
  - **Valid targets:** the other family's open (staffed) businesses; guarded, not-closed Village and Shops blocks (`townTargets`). Never HQ, Empty spaces, unstaffed/under-construction businesses, or closed blocks.
  - **Defense** (counted when the fight resolves) = target's staff/guards + `response` (1.5) × defender's free gang members. **Win chance** = A^`sharpness` ÷ (A^`sharpness` + (`home` × Defense)^`sharpness`).
  - **Resolve:** first mover's fight first; one roll per fight from the game's seeded generator. Target no longer valid or no fighters left → **cancelled**: refund, no Suspicion or Trust, doesn't count.
  - **Losses (for good):** win: round(`winLossAtt` × fighters) / round(`winLossDef` × defenders); lose: `loseLossAtt` / `loseLossDef`; round half up; defenders = target's staff/guards + defender's free gang members; **free ones first**, then the target's staff/guards (business → "Ready · needs N"; Village/Shops → unguarded, earns nothing until guarded). This month's salary of lost members stays paid.
  - **Won raid:** target **closed** for the next `closeMonths` paydays (reopens at the start of month N+3): no income, Suspicion, monthly Trust or block effect; can't be raided by police or the other family; still in Net Worth; converting ends it. **Loot** = target's line from this month's payday, after Trust; the defender's cash is untouched.
  - **Costs at month end:** attacker Suspicion + (`suspAtt` + `suspAttStep` × fights it started before), Trust − (`trustAtt` + `villageRaidTrust` for a Village + `shopsRaidTrust` for Shops + `nearVillageTrust` if a business/Shops target shares a side with a Village); defender Suspicion + `suspDef`. No watched ×1.5.
  - **Rival** (`fights.rival`, GDD §10): before its economy moves: strike back (≥ `strikeBackChance`) if hit last month; else raid when you have ≤ `weakAt` free, if it can reach `minChance`, target gap swing ≥ `minSwing`, expected gain ≥ `minEdge` × cost; war chest = your lowest free count over the last 2 months (end of month), up to `matchMax`, never below `baseChest` from `firstMonth`; dismiss above it after its economy moves. Never raids Villages/Shops (`townTargets` false), not below `trustFloor` Trust, not above `maxSuspicion`.
- Run `npm run balance` after any rule or number change and report the **varied-habits** first-mover win % (pass 47–53%), plus fights per game, police raids per family and bankruptcies.

## How to work with me (the designer, Tata — new to coding)
- **Plan first.** For each milestone, show a short plan (files to create/change, what I'll see when done) and wait for my OK.
- Small steps. After each step: run `npm test` and `npm run build`; both must pass before you say it's done.
- Explain in plain words what changed and how I can see it in the browser.
- Commit to git after each finished milestone with a clear message. Never delete `docs/` or `data/` files; never rewrite git history.
- If you find a balance or rules problem (for example a money loop with fights), describe it and suggest a fix. Don't change numbers yourself.
- New designer files arrive in `designer-inbox/<milestone>/` with a README saying where each one goes.

## Commands
- `npm install` — install dependencies (first time)
- `npm run dev` — start the game locally (open the URL it prints)
- `npm test` — run tests (engine tests must include the scripted-plan checks and the fight rule tests)
- `npm run build` — production build check
- `npm run balance` — 1,000+ mirror-match games: varied-habits first-mover win % (pass: 47–53%), identical-bot % (info), town 90%-owned month; with fights on also fights per game, police raids, bankruptcies

## Out of scope for Stage 2 (v1)
Takeover, HQ assault, pulling guards to fight, event cards, adjacency rules, upgrade cards, per-block fees, saving/loading, sound, final art, mobile layout, AI dialogue, online play, difficulty levels, selling Village/Shops blocks.
