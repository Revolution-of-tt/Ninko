# Ninkyō — Stage 1 Build Plan

10 milestones plus rules updates R1 and R2, done **in order**. Each one ends with something you can test. Engine first (the rules, tested), then screens.

**How to use:** start a Claude Code session in the `ninkyo-game` folder, paste the milestone's prompt, read Claude's plan, reply **OK** (or change it), then let it build. When it says done, check the **"You'll see"** line yourself before moving on.

**Start of every session, paste:**
> Read CLAUDE.md and docs/build-plan.md. We're on milestone M__. Show me your plan for it before changing anything.

---

## M0 · Project setup
**Goal:** an empty app that runs, with tests and git working.
**You'll see:** a page that says "Ninkyō" in the browser; `npm test` passes one sample test.

> Set up the project in this folder as described in CLAUDE.md: Vite + React + TypeScript, Vitest, folders src/engine, src/ui, src/data. Keep the existing CLAUDE.md, data/ and docs/ untouched. Add a README with the commands. Start git and make a first commit. Show me your plan first.

## M1 · Game data
**Goal:** the game reads every number from `data/game-data.json`.
**You'll see:** a test that checks the data file loads and has 5 businesses, 3 fee levels and 10 zone types.

> Milestone M1: create TypeScript types for data/game-data.json and a loader in src/data. Add tests that the file loads and has the expected sections. No game logic yet. Plan first.

## M2 · Random town
**Goal:** a new random 8×5 town from a seed, following the ingredient counts in the data file.
**You'll see:** tests pass; a temporary debug page prints a town as a grid of codes; same seed = same town.

> Milestone M2: write a seeded random generator and a town generator in src/engine. Use the zone counts from game-data.json (10 Village, 2 Shops, 20 Empty space, 2 HQ, 1 Station, 1 Shrine, 1 Police box, 3 scenery). Each family gets its HQ + 2 Village blocks at random. Mark bonus spaces (empty space sharing a side with Station or Shrine) and watched spaces (within 1 block, incl. diagonal, of the Police box). Guarantee at least 4 bonus spaces and keep the HQs apart. Tests: counts, determinism by seed, flags correct on a hand-made town. Plan first.

## M3 · Month engine (the heart)
**Goal:** resolving a month gives exactly the numbers in the designer's sheet.
**You'll see:** the scripted Honest and Greedy plans in docs/test-plans.json reproduce the sheet month by month (within 1%): Honest ends at ≈ ¥93,627, Greedy ≈ ¥79,735.

Month order (this is how the sheet calculates; match it):
1. Pay for blocks bought, businesses built, hiring (gang members are hired automatically in tests to cover every block's guards and business staff; staff count from the month building starts), and bribe (cost grows +50% per earlier bribe).
2. Income = (village blocks × fee level + shop blocks × rent [halved if **last month's** Suspicion > 70] + every **open** business's income × demand multiplier × 1.3 if on a bonus space) × Trust multiplier from **last month's** Trust. A business opens when `month ≥ month built + buildMonths`.
3. Salaries = all gang members × salary.
4. Cash = cash − spending + income − salaries.
5. Suspicion = clamp 0–100 (last + Σ open businesses' suspicion [× 1.5 on watched spaces] − cooldown − bribes × 25). At 100: raid.
6. Trust = clamp 0–100 (last + trust-on-build of this month's builds + Σ open businesses' trust per month + village blocks × fee-level trust).
7. Land value = last × 1.02 + land bought this month. Business value += 70% of build cost.
8. Net Worth = cash + land value + business value. Check losses: cash < 0, Trust 0, HQ lost.

> Milestone M3: build the month engine in src/engine following the month order in docs/build-plan.md M3 and the GDD. Add an "expected demand" mode for tests (multiplier = 0.25×slow + 0.5×1 + 0.25×busy). Write tests that replay docs/test-plans.json (normal spaces, auto-hire, expected demand) and match the expected cash, Net Worth, Trust, Suspicion and gang members each month within 1%. If they don't match, explain the difference before changing anything. Plan first.

## M4 · Player actions
**Goal:** every action from the side panel works and refuses illegal moves.
**You'll see:** tests for buy block, recruit, build (incl. "Empty space only" and opening time), set fee level, bribe (max 1/month), plus clear error messages ("Not enough cash", "Not enough free gang members").

> Milestone M4: add player actions to the engine: buy a free block, recruit gang members, build a business on an owned empty space, set the fee level, bribe. Validate everything and return friendly error messages. Keep a "bought this month" log and a forecast function (expected income, salaries, recruiting, net) for the side panel. Tests for each action and each error. Plan first.

## M5 · Rival
**Goal:** the rival plays its own turn by the rules in the data file.
**You'll see:** in 100 seeded games the rival never breaks a rule, never goes bankrupt, and its final Net Worth is in the same range as a reasonable player.

> Milestone M5: implement the rival family in src/engine following rival.rules in game-data.json (same start and rules as the player, no limit on actions per month; maxActionsPerMonth = 99 is only a difficulty knob). See GDD v1.8 §10 for what counts as an action, the reserve and the block order. It must keep a cash reserve and never break a rule. Add a test that runs 100 seeded games with a simple bot player and reports the rival's average Net Worth, bankruptcies (must be 0) and rule violations (must be 0). Plan first.

## M6 · Main screen
**Goal:** the Main screen from docs/screens.md, connected to the engine.
**You'll see:** the map with your and the rival's blocks, the top bar, all side-panel tabs working, the forecast updating, and End month advancing the game.

> Milestone M6: build the Main screen described in docs/screens.md section 3 (top bar, 8×5 map with tile states and "?" tooltips on Station, Shrine and Police box, side panel with tabs Overview, Gang, Fees, Police, Property and a disabled "Fight · later", forecast, End month button). Placeholder visuals only, using the colors in screens.md. Connect it to the engine. Plan first.

## R1 · Rules update (between M6 and M7)
**Goal:** the coin flip, first-mover cash and land boom from GDD v1.9 work in the engine and on the Main screen.
**You'll see:** `npm run balance` reports the first mover winning about 50% (target 47–53%) and the town filling around month 11–12; tile prices rise as blocks are bought; when the rival moves first, its moves happen before your planning.

> Milestone R1: add the GDD v1.9 rules to the engine and the Main screen: coin flip at game start (seeded) decides who moves first every month; the first mover starts with turnOrder.firstMoverStartCash; every block bought by either family multiplies the price of all remaining free blocks by (1 + land.priceRisePerBlockSold); the watched ×1.5 only applies to Suspicion going up. The scripted-plan tests keep running in "solo economy" mode (no rival, no coin flip, no land boom) so they still match the sheet. Then run npm run balance and report. Plan first.

## M7 · The other screens and the full flow
**Goal:** a complete game from Title to End screen.
**You'll see:** Title → Street Report → Main → Block panel → End month → Month Report → … → End screen → Play again.

> Milestone M7: build the Block panel, Street Report, Month Report, Title and End screen from docs/screens.md and connect the full flow for 12 months, including all endings (win, rival wins, bankrupt, Trust 0, HQ lost). Plan first.

## M8 · Street Life animation
**Goal:** the town feels alive between months.
**You'll see:** for ~5–10 seconds after End month, dots walk into shops, more dots for bigger income, and income numbers float up. A Skip button works.

> Milestone M8: add the Street Life animation from docs/screens.md (dots from Station, Shrine and scenery blocks into businesses, count based on income, floating income numbers, skippable). Use CSS or a canvas, no new library unless you explain why. It must not change any game numbers. Plan first.

## M9 · Test, fix, done
**Goal:** Stage 1 meets every box in docs/Stage1_Definition_of_Done.md.
**You'll see:** an auto-play test of 100 games with no errors, a list of any problems found, and the checklist ticked.

> Milestone M9: add an auto-play test that plays 100 full games with random legal moves and checks there are no crashes or impossible states. Then go through docs/Stage1_Definition_of_Done.md item by item, tell me what passes and what doesn't, and propose fixes. Don't change game numbers without asking. Plan first.

## R2 · Rules update v2.2 / v2.3 (after the first playtest)
**Goal:** 18 months, selling land, converting businesses, no guard on empty land, staff on opening, Net Worth with Empty spaces at sale value (GDD v2.3, data v11).
**You'll see:** "Ready to open" on the Street Report with Staff buttons; "Ready · needs N" and "Sell ¥X" on tiles; Sell, Staff and Convert in the Block panel; "Land boom: your empty spaces +¥X" on the Month Report; an 18-bar chart on the End screen.
**Check:** `npm test` (18-month scripted plans within 1%, rule tests, auto-play with Sell / Convert / Staff) and `npm run balance` (varied habits: first mover 47–53%; identical bots are info only).
**Added while building:** three selling fixes that close two money loops (GDD v2.3 §6.5): a block sold in the month it was bought returns its price − 3%; no buying land after a sale that month; a business started this month can't be sold until next month. Rival convert minimum 4 months (data v11).

## R3 · Village and Shops (GDD v2.4, data v12)
**Goal:** make Village and Shops worth buying all game: their prices rise 3% per block bought (Empty spaces stay at 9%), each Village gives −1 Suspicion a month, each Shops block gives +5% income to all your businesses.
**You'll see:** "Also: …" lines in the Block panel and "?" tips on Village and Shops tiles; a two-rate land boom line; the Police tab hint; "−N villages" and "×1.05 shops" on the Month Report.
**Check:** `npm test` (18-month scripted plans within 1%: Honest ¥197,245 no raid, Greedy ¥178,294 raid in month 16; auto-play 0 rule problems) and `npm run balance` (varied habits 47–53%; new line: month all Empty spaces are owned).
**Result:** first mover 48.9%, town full month 13.0, Empty spaces all owned month 11.7, 0 losses. Town 90% owned month 12.4 (Definition of Done v6 target: 12 or later; Empty spaces 11 or later).

**After R3:** playtest with 2–3 people (does a first game finish in 40 minutes without help?), then decide on Stage 2 (fights).


---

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
**Result (Nov 10):** 387 tests pass, build passes. Fight engine in `src/engine/fights/` (targets, Defense and win chance, ordering and cancelling, resolving, losses, closure, loot, costs, re-guarding, random fight bots, fight rule checks). Scripted plans match the sheet within 1% with fights on and off; 30 full games are identical with fights off. Auto-play 100 games with random fights for both families: 670 fights, 0 rule problems. `npm run balance`: varied habits 48.9%, identical bots 17.9%, town full month 13.0, 0 problems (= Stage 1). Details: `docs/Stage2_DoD_report.md`.
**Decided while building:** an unguarded Village/Shops block works like a closed one until guarded again; cancelling an order refunds only the ¥ per fighter; in the raid month the target is still open (closure starts N+1).

## S2 · Rival fights + balance
**Goal:** the rival fights by `fights.rival` (strike back, raid when you're weak, war chest, dismiss); balance with fights on matches the design sims.
**You'll see:** `npm run balance` prints first-mover %, fights per game, police raids, bankruptcies, fights by month and raid targets, next to the designer's numbers.
**Check:** varied habits 47–53% (design 50.5%), fights per game 2.5–3.5 (design 2.96), police raids ≤ 0.6 per family (0.39), bankruptcies ≤ 1% (0%).
**Result (Nov 10):** the rival fights by `fights.rival` (`src/engine/fights/rivalFights.ts`): guards back and staff first, then strike back / raid when you're weak (best target by gap swing and edge), war chest, its economy moves, then dismiss above the chest. `npm run balance` (2,000 games, fights on): first mover **50.5%**, **2.96** fights per game (88% of games), police raids **0.39** per family, **0%** bankruptcies, 34% of fights in months 13–18, targets 81% venues / 19% dens, town 90% owned month 13.5: all equal to the design sims. 408 tests pass; auto-play 0 rule problems. Stage 1 rival tests now run with fights off (they test Stage 1 rules).
**Decided while building:** Suspicion limit counts the rising step (Suspicion + 10 × fights started > 70); restaff a raided business only when it reopens; any raid must keep 2 months of salaries.
**Open (designer):** before month 3 the rival's war chest is 0, so it dismisses its starting free gang members; with a month-1 venue it then has to hire all 3 staff, and in auto-play a nearly broke rival was raided into bankruptcy through its Villages in 3 of 100 games (0 of 2,000 mirror games). See `docs/Stage2_DoD_report.md`.

## S3 · Fight screens
**Goal:** play fights in the browser (GDD §23 "v3.0 additions").
**You'll see:** Raid… on rival blocks, the Fight panel with "Win chance now", a fight moment and result banner in Street Life, a Fight card in the Month Report, "Closed · until month N" badges, the rival's free gang members in the rival panel.
**Check:** a full game in the browser with at least one fight each way; `npm test` + `npm run build`.
**Result (Nov 10):** fight screens built (`FightPanel.tsx`, `tabs/FightTab.tsx`, `tabs/OrderLine.tsx`, `view/fightPanelView.ts`, `view/fightTextView.ts`, `styles/fights.css`, plus tiles, top bar, Block panel, Street Life, Month Report, Gang and Police tabs). 421 tests pass, build passes, auto-play also runs every fight view (0 problems). Full browser game with **seed 1**: you won a raid in month 4; the rival raided you in months 8 and 11 (won) and 16 (held). `docs/screens.md` has a "Stage 2: fights" section; GDD §19 Q11–15 are on the playtest sheet.
**Decided while building:** the loot estimate leaves out the rival's Trust effect; expected losses say "(if nothing changes)"; "+N this month" for any rise in the rival's free gang members; a closed business is left out of "Ready to open" and "Staff all" until it reopens; the fighter slider goes up to your free gang members + 10.

**After S3:** playtest with 3 people (first-time player ≤ 45 min, at least one fight each, GDD §19 Q11–15), then decide on Takeover, event cards, adjacency and upgrade cards.

---

## S4a · Playtest fixes, Attack wording, early lock (GDD v3.1, data v14)
**Goal:** the v3.1 rule changes that don't touch the rival's habits (early lock, convert without a demolition month), "Attack" everywhere, and the playtest fixes from GDD §23 "v3.1 additions".
**You'll see:** venue and den rows "Available from month 4/6"; "Pays back in ~N months on land you own"; "Suspicion 14 (−6/mo)" and the "→ next month ~104 ⚠ police raid" warning; "Attack…" and the new banners; Staff all with a confirm step; the game fits a 13-inch laptop window.
**Result (Nov 20):** 448 tests pass, build passes. Scripted plans: Honest ¥181,804, Greedy ¥178,294 (every month within 1%, fights on and off). `npm run balance` (nothing tuned): first mover 53.4% (design sim 53.3%; the mirror gate is replaced in S4b), 0.56 fights per game (was 2.96: the tier-1 rival rarely has a venue or den to attack now), 0.00 police raids, 0% bankruptcies. Details: `docs/S4a_report.md`.
**Decided while building:** the "YOU LOST" banner also shows the losses; the closed text replaces the tile's sub-line (no separate badge); "Staff all" shows in the Property tab with 1+ waiting and in the Street Report with 2+; the lock check (`lockProblems`) runs in the full-game tests, not in `checkInvariants` (rule tests place dens by hand in early months).

## S4b · Rival v2 (tiers, rank) (GDD v3.1 §10.1, data v14)
**Goal:** the rival plays one of six tiers (`rivalTiers`: the base rival with a tier's habits replaced); the rival rank is kept between games; the balance report checks every tier against the design sim.
**You'll see:** "Rival rank N of 6" on the title, coin flip and rival box; the tier's starting amounts; "Rival rank: 2 → 3" on the End screen; a small "Reset rival rank" link on the title.
**Result (Nov 20):** 481 tests pass, build passes. Tier 1 = the old rival exactly (all old rival tests unchanged). `npm run balance` (500 games per tier): every win, fight, attack, police raid and loss count equals the design sim in all six tiers except one tier-2 game (player wins 14.8% vs 14.6%). Net Worth averages are within ¥55 a game. All of it comes from one timing difference: the sim counts an attack's Suspicion for that month's Shops rent, our engine (GDD §11.3) at the month end. Rival losses 0 in every tier; 0 rule problems. Details: `docs/S4b_report.md`.
**Decided while building:** no fighter cap for tiers 1–2 (designer); `patience` must be 0 (not implemented, as allowed by the spec); the rank moves once, when the game ends; the old mirror-match balance is replaced by the per-tier report.

## S5a · Guided first game + clarity pass (spec `docs/S5a_guide_spec.md`, screens only)
**Goal:** first-timers learn by doing: a guided first game, one-time tips, a colour code, a result preview on every confirm, fewer words, the rival's turn replayed.
**You'll see:** "Guide me" on the Title; the Old Boss bubble with a pulsing arrow in months 1–4; "¥12,000 → ¥8,500" under every confirm and in the top bar; purple Suspicion; "+ Recruit" in the top bar; the rival's moves replayed with NEW dots; "Customers: Workers" on grey blocks; How to play opens on "The short version".
**Result (Nov 21):** 509 tests pass, build passes, `npm run balance` identical to before S5a (`docs/balance-before-S5a.txt`). Words −29% overall (Block panel −53%; the map and reports are mostly numbers). Guided game checked in the browser with `?seed=1` (you first) and `?seed=2` (rival first). Details: `docs/S5a_report.md`.

## S5b · Rival tiers 4–6 + small S5a follow-ups (GDD v3.2, data v15)
**Goal:** tiers 4–6 buy Shops from month 8 (`eco.shopsFrom`), attack whenever it is worth it (`fight.weakAt` 99) and push late from month 13 (`fight.late`); the rival chip says what the new men do; the guide bubble moves over the Key strip; brown Workers dots.
**You'll see:** "Rival hired 10 men · its Defense +15 on every block"; the guide bubble under the map with no tile covered; brown Workers dots in Street Life; a tier 4–6 rival that takes Shops and attacks more in months 13–18.
**Result (Nov 28):** 523 tests pass, build passes. `npm run balance` against `docs/balance-targets-v15.json`: tiers 1–2 match exactly (tier 2 is no longer 1 game off); tiers 3–6 match in every count (wins, fights, attacks, police raids, losses, rival Net Worth); only the player's average Net Worth differs by ¥1–30 a game, because those targets were made with the sim's player capped at 12 fighters (the game has no cap; a run with the cap matches exactly). Designer: note it. Rival losses 0. Details: `docs/S5b_report.md`.

## S5c · Grey-block bonus, rival placement, stall screens (GDD v3.3, data v16, spec `docs/S5c_spec.md`)
**Goal:** a business next to its grey block earns more (Port bar ×1.2, Offices restaurant ×1.2, Factory stall ×1.5; `greyBonus`); every rival tier picks business + space together by what that block earns (`eco.placeAware`); the screens show the stall as a cheap start you upgrade later.
**You'll see:** "×1.2 bar" badges on the map; "Customers: Sailors · bars next door earn ×1.2"; "×1.2 Port" on Build rows; "Cheap now, upgrade later: converting costs only +¥125" on the stall row; the guide's stall hint; the month-10 stall tip; "×1.2 port" in the Month Report; a grey-block line in How to play.
**Result (Nov 28):** 551 tests pass, build passes. `npm run balance` against `docs/balance-targets-v16.json`: tiers 1–4 match exactly; tiers 5–6 differ in one game of 500 each (seed 418), from one timing difference in how the behind/ahead posture counts Net Worth (the sim leaves out land bought this month; the game counts it, as on screen). Designer: keep the game's rule; the sim was fixed and `docs/balance-targets-v16.1.json` matches all six tiers exactly. Rival losses 0. Details: `docs/S5c_report.md`.

**Current:** data v16, GDD v3.3, rival v2 (all tiers placeAware), S5a screens + S5b follow-ups + S5c screens.
