# Ninkyō 任俠 — Handoff Note v6.1 (Stage 2 playtest reviewed → open exploration + S4)
*Nov 11, 2026 · read this first · replaces v6 as the current note (v6 kept as history). v6.1 change: the balance questions are **open**. The previous chat's recommendations are starting points, not conclusions (section D).*

## A. Simple steps (in order)
1. **New design chat** in the "Game Design" project, folder `Game design project 4` linked. First message: section H.
2. In that chat, **explore before deciding** (section D): the chat asks questions, proposes new kinds of simulation and new bot behaviours, runs wider variations in `Simulations/v12_sim`, and brings options with evidence. Tata decides afterwards.
3. When Tata has chosen, the chat writes **Sim Report v12 → Numbers v14 (sheet + export) → GDD v3.1 → S4 prompt** (fixes + any number changes). The prompt goes in `Design/`, and its files go in `ninkyo-game/designer-inbox/S4/` with a README.
4. **Claude Code** (desktop app → Code tab → folder `ninkyo-game`, new session): *"Read CLAUDE.md and docs/build-plan.md. We're on milestone S4. Show me your plan before changing anything."* then paste the S4 prompt.
5. Optional: record the playtest in the repo (section I).
6. After S4: a short re-playtest (does the rival still lose every game?), then **Stage 3** (art, sound, polish). Stage 2 "depth" stays parked.

## B. Where things are (`Desktop/Game design project 4/`)
| Folder | Current files |
|---|---|
| `Design/` | GDD v3.0 · Stage 2 Rule Decisions v2 · Stage 2 DoD · Stage 2 Build Plan · CLAUDE_md v4 · prompts S1–S3 · Depth Parked · Handoff v5 · **this note (v6)** |
| `Numbers/` | `Ninkyo_Numbers_v13_2026-11-10.xlsx` + `export_v13/` (still the current data) |
| `Simulations/` | **`v12_sim/` (new, Nov 11)** = v11_sim + playtest-review scripts (read its `HOW_TO_RUN.md`) · `v11_sim/` unchanged · Sim Reports v11 + v11.1 · `build_numbers_sheet_v13.py` · `export_game_data_v13.py` |
| `ninkyo-game/` | The game (git). S1 `39b64f9` · S2 `8e82d8e` · S3 `5f79b55` · 421 tests · game data = export v13 (checked identical) |

## C. Playtest results (Nov 11)
**Who:** Tata + 1 other player · **Time:** under 20 min per game for both (target ≤ 45) · **Crash:** none reported · **Results:** Tata 3 games, won all 3, about ¥300k vs ¥180k, as first and second mover. The other player also played (no separate notes).

**How Tata played:** spent everything early (bar or venue fast), raided the rival a lot (won the game even after losing fights), kept many free gang members (21 free at month 9 in the screenshot).

**Notes and what we decided:**
| # | Note | Decision / status |
|---|---|---|
| 1 | "YOU HELD" unclear; didn't know if he won when raided | **S4:** banners "Rival attacked your Bar (D2): **YOU DEFENDED** · you lost 1, they lost 3" / "**YOU LOST** · Bar closed until month 9" |
| 2 | Another word for raid | **Decided: "Attack"** for gang fights everywhere (buttons, panels, banners, reports). "Police raid" stays for the police. (Japanese 殴り込み can be a decorative label in Stage 3) |
| 3 | Screen doesn't fit (bottom map row and End month cut off on a MacBook window) | **S4:** layout fits the window height: map scales down, side panel scrolls inside, End month always visible |
| 4 | Recruit stepper: after recruiting 5, pressing + makes 6 and recruits 6 more | **S4:** reset the stepper to 1 after each recruit; show "You'll have N (X free)" before confirming (bug in `src/ui/tabs/GangTab.tsx`: `count` is never reset) |
| 5 | Auto-staff when free gang members exist | **Decided: "Staff all" button** (Street Report + Property tab): staffs every ready business from free gang members, hires the rest, shows "leaves you N free" before confirming. No automatic staffing (it could silently empty the war chest) |
| 6 | Same-month attacks: what happens to free gang members? | Answered (rules unchanged): first mover's fight resolves first; ordered fighters still defend at home until their own fight; losses carry into the second fight; if none of the ordered fighters are left, that fight is cancelled and refunded. Could go in How to Play |
| 7 | Police raid came as a surprise (warning only at 80; some months +50) | **S4:** show **next month's projected Suspicion** and warn when the projection reaches 100 ("Suspicion 62 → next month ~104 ⚠ police raid") |
| 8 | Show how much Trust / Suspicion change per month | **S4:** top bar "Suspicion 14 (−6/mo)", "Trust 55 (+3/mo)", tooltip breakdown (den +12, Villages −5, cooling −5, next attack +30…) |
| 9 | Do several Shops compound? | Answered: no, they add up: +5% per Shops block, max 2 → +10% |
| 10 | Gang members in Net Worth? | Recommended **no** (they're a cost; would reward hiring in month 18). Tata didn't push back. Can show gang count next to Net Worth without counting it |
| 11 | Village −3 Suspicion instead of −1 | Recommended **no**: the screenshot shows Villages + restaurants already outweigh a bar + venue (−6/month), which is why rising attack Suspicion didn't hurt. −3 would make attacking almost free. Fix the surprise with item 7 instead. Tata didn't push back |
| 12 | Rival "+3 this month free" unclear | **S4:** keep, reword: "⚠ Rival hired 3 free men this month" (the hint that an attack may come) |
| 13 | Street stall pointless (early: bar/restaurant better; late: land too expensive) | See D3 |
| 14 | Starting cash too high: buy a lot in month 1, game too fast early | See D2 |
| 15 | Bot too easy: wins 100% by a big margin | See D1 (main issue) |

**Bugs seen in the screenshot (S4):**
- A **closed** business shows "Under construction · opens month 4" (B4 stall, month 9). Cause: `src/ui/view/tileView.ts` `ownedSubline` checks `!isOpen` before closed. Fix: show "Closed · until month N" first.
- From v5, still open: the result banner covers the top map row; the Guard button was never seen in the browser.

**S4 extra (from D3):** build panel shows **"Pays back in ~N months on land you own"** for each business.

## D. Open questions: explore first, don't conclude yet
**Tata's brief for the new chat:** don't adopt the previous chat's recommendations yet. Run **more simulations with more variations**, look for **other ways to make the bots smarter and the game better**, and feel free to **ask, recommend, create new kinds of simulation, and suggest anything else** (rules, rival design, pacing, UX), including ideas nobody has raised. Show the plan first and wait for OK before running big batches.

**The three questions (still open):**
1. **Rival too easy for humans.** What makes the rival competitive against a good human without punishing first-timers or breaking first-mover fairness?
2. **Early game too fast / starting cash too high.** How do we slow month 1 down (fewer big buys) without making fights disappear?
3. **Street stall feels pointless to a human.** Is this a number problem or a perception problem?

**Previous chat's leads (starting points only, not decisions):**
- Q1: a 1.5-month rival cash reserve fixed the human-like bots (46–49%) but made the head start a knife-edge. Fallback idea: Hard mode.
- Q2: a small starting-cash cut (¥10,500–11,000); ¥10,000 or less made fights vanish.
- Q3: no number change, show "pays back in ~N months on land you own".

**Directions worth exploring (ideas, not a to-do list; add your own):**
- **Smarter rival, not just a smaller reserve:** saving up for a venue/den on a bonus space instead of a stall; reading the player (Net Worth gap, player free count, recent attacks) and switching posture (catch-up / defend / punish); timing attacks on Busy months; targeting the player's best open business; bribing to keep attacking; selling or converting late; difficulty levels built from several knobs.
- **Better "human" test bots** so balance is checked against strong play, not only rival clones: a look-ahead or search bot (try a few move sets, keep the best by expected Net Worth), a bot evolved/tuned by random search over its own knobs, a bot that copies Tata's style more faithfully (spend-first, many free, attack the rival's best earner every month it can, Low fees + Villages + restaurants to cancel Suspicion). Use the strongest bot as the "good human" benchmark.
- **Fairness without a cash knife-edge:** other ways to balance going first (e.g. a smaller cash gap plus something else such as the second mover picking first in month 1, the first mover's first attack only from month 4, or a cheaper first land block for the second mover); wider bot habit noise; checking fairness for a human vs the rival (not only bot mirrors).
- **Pacing:** starting cash, month-1 limits (e.g. one build in month 1), venue/den build costs or build times, land boom %, and how each changes fights per game and months 13–18.
- **Stall:** other roles (e.g. no salary, can't be attacked, small Trust or Suspicion effect, cheaper conversion from a stall) and whether players would read it differently with the payback line.
- **Anything else from the playtest:** many free gang members (21) costing only ¥2,100/month, attack Suspicion cancelled by Villages + restaurants, the rival's 5 stalls by month 9.

**Keep in mind:** Stage 1 economy is playtested, so every change re-runs all gates (first mover 47–53% with varied habits, ~2.5–3.5 fights/game, police ≤ 0.6, bankruptcies ≤ 1%, `plancheck` 0.000% with fights off where relevant). Watch first-timer win rate (target ~40–50%) and a strong-human benchmark (target ~50–60%, not 100%).

## E. Sim findings (Nov 11, `Simulations/v12_sim`, export v13 data; Sim Report v12 not written yet)
Baseline check: mirror 49.4% first mover (1,000 games), 2.95 fights, same as v11.1.

**1. Why the rival loses to humans**
- **Not a bug:** game data = export v13; the game's rival runs the same `ruleBasedTurn` path as the sim (`freeHistory` recorded in `resolveFights.ts`).
- **Raiding isn't the cause.** Bots copying Tata's raiding (`tata.ts`, `tata2.ts`: keep 3–15 free, raid at 55–70%, Low fees, bribe at 70) win **0–59%**. Raids cost fighters, hires and cash. No bot reached 100%.
- **Aggressive spending is.** `tata3.ts`: 0.5–1 month cash reserve + keep 2 free → **64–69%**. Adaptive / raider with 1-month reserve 59–62%. Same as the Stage 1 open point (1-month reserve won 81% without fights). A human who also reads the board → Tata's 3/3.
- Rival Net Worth by month (`rivnw.ts`): month 9 median ~¥52k (p90 ¥64k, so Tata's month-9 rival was normal); final median ~¥300k (p10 ¥242k). Tata's ~¥180k rival finished far below any sim game: his play (probably attacks closing its venues/bars in months 10–18) hurt its late growth more than bots manage.

**2. Rival fixes (`bench.ts`, 400 games per row; benchmarks B1 res1+2 free, B2 res0.5+2 free, B3 res1 adaptive, B4 res1 raider+2)**
| Rival variant | Mirror 1st | First-timer (0 free) | B1–B4 player wins | Fights (mirror) |
|---|---|---|---|---|
| V0 now | 49.6% | 40.5% | 60–69% | 2.95 |
| V3 raids when you have ≤ 3 free | 50.5% | 40.8% | 58–70% | 3.14 |
| V4 war chest max 10, min 2 | 46.7% | 47.8% | 60–70% | **0** |
| **V1 reserve 1.5** | **65.2%** (head start not re-tuned) | **49.0%** (bust 1.0%) | **46–49%** | 3.33 |
| V2 reserve 1.0 | 84.8% | 50.7% (**bust 17.5%**) | 43–52% | 3.15 |
| V5 reserve 1.5 + weak ≤ 3 | 65.4% | 49.0% | 47–50% | 3.64 |
Only the **reserve** moves the needle. Patch key: `"rival.rules.1.threshold": 1.5`.

**3. Head start with reserve 1.5 (`hs3.ts`, 800 mirror games each)**
- Start ¥12,000: first mover ¥11,000 → 26.9% · 11,050 → 36.9% · 11,100 → 38.1% · **11,150 → 63.6%**. **Knife-edge** (month-1 venue affordability). No fair value found.
- Start ¥10,000: 8,600 → 64.6% · 8,500 → 57.4% · 8,000 → 17.9%. Start ¥9,000: 8,100 → 52.6%. Start ¥8,000: 7,000 → 44.3%.
- Start ¥10,000 with reserve 2 (now): 8,500 → 41.5% · 9,000 → 73.6% (smoother).
- **Lower starting cash slows the game** (90% owned month 14.2–15.4 vs 13.5; final NW ~¥250k vs ~¥300k) **but kills fights** (0.1–0.3 per game, police raids 0): venues/dens come too late to be targets. Not tested yet: ¥10,500–11,500.

**4. Stall (`stall.ts`, 500 games; "worth" = guard-2 player with stalls minus the same player never building stalls)**
| Stall | Mirror 1st | Stalls / family | Never-stall wins | Stall worth |
|---|---|---|---|---|
| Now | 49.2% | 3.74 | 41.0% | 4.4 pts |
| Income ¥500 | 71.2% | 3.98 | 21.8% | 19.6 pts |
| Cost ¥250 | 60.4% | 4.45 | 36.2% | 10.4 pts |
| +1 Trust/month | 65.8% | 3.69 | 25.2% | 19.6 pts |
On owned land a stall nets ¥300/month and pays back its ¥500 in under 2 months; the land price is already paid. Buffs make it compulsory and break first-mover balance → explain, don't buff.

**Next sim round (one possible plan; the new chat may change it):**
1. Start cash ¥11,000 and ¥10,500 (maybe ¥11,500) × rival reserve 1.5 (and 2 for comparison): head-start sweep in steps of 50–100, 800 games; look for a smooth curve near 50%, fights ≥ 2.5, police ≤ 0.6, bust ≤ 1%.
2. If the knife-edge stays: try wider habit noise for the bots (reserve ±0.75), or keep Normal at 2 and make 1.5 the Hard mode.
3. Re-run `bench.ts` on the chosen set (first-timer and B1–B4 should land ~45–55%), then `f4.ts` style circle (2,000 mirror), `frules.ts`, `plancheck` with fights off.
4. Write Sim Report v12, then build Numbers v14 (`build_numbers_sheet_v14.py` from v13) → recalc → export_v14 → `checkexport` + `plancheck` on the export.

**How to run (cloud workspace, fastest):** stage `Simulations/v12_sim` (≈80 files, 2 calls of ≤ 50) + `Numbers/export_v13/*.json`, then `npm i -D tsx@4 typescript@5`, `cp export_v13/game-data.json /tmp/exp13.json`, e.g. `DATA=/tmp/exp13.json npx tsx scripts/bench.ts V1 '{}' '{"rival.rules.1.threshold":1.5}'`. ~1,000 games ≈ 10 s; run 4 processes in parallel. **Copy changed sim files back** to `v12_sim` after each change.

## F. Parked (unchanged)
Stage 2 depth: Takeover · Event cards · Adjacency · Upgrade cards (`Design/Ninkyo_Stage2_Depth_Parked_2026-11-10.md`). Art direction for Stage 3 can start in parallel.

## G. How Tata wants to work
- Show a plan and wait for OK before multi-step work. Ask before big tasks. Challenge ideas, flag risks honestly.
- **Never overwrite or delete files: make a new version** (GDD v3.1, Numbers v14, v12_sim…). Keep every file consistent after a decision.
- Numbers never change silently: sheet → export → `ninkyo-game/designer-inbox/S4/` (+ README) → Claude Code moves them in → `npm run balance` (first mover 47–53%, ~3 fights/game, police ≤ 0.6, bust ≤ 1%).
- Simulate before handing rules to Claude Code; sheet, export and sim must match.
- Match Tata's language (English / Thai / mix). Plain, concise.
- Claude Code prompts: paste-ready in a code block **and** saved as a file in `Design/`.
- GDD v3.1 must also fix the §11.6 wording (it's the **whole town** 90% owned ~month 13.5) and use "Attack" for gang fights.

## H. First message for the new design chat
```text
We're continuing the Stage 2 (Raid) playtest review of Ninkyō. Read claude/Ninkyo_Handoff_v6.1_2026-11-11.md from the project first (playtest notes, sim findings, open questions), plus claude/Ninkyo_GDD_v3.0_2026-11-10.md. My files are in the folder "Game design project 4"; the simulation engine is now Simulations/v12_sim (read its HOW_TO_RUN.md).
I don't want to adopt the last chat's recommendations yet. Please explore more widely first: more simulations with more variations, new ways to train or design the bots (both the rival and the "good human" test bots), and any other ideas to make the game better. Ask me questions, recommend, invent new kinds of simulation, and suggest anything you think is worth trying. Start by confirming where we are, then show me your exploration plan and wait for my OK.
```

## I. Optional: record the playtest in the game repo (new Claude Code session)
```text
Read CLAUDE.md. The designer has finished the Stage 2 playtest. Update docs/Stage2_DoD_report.md: add a short "Playtest (Nov 2026)" section with the notes below. Tick only the boxes my notes support: no crash in any full game; first game well under 45 minutes (under 20 min). Leave unticked, with a short reason: "3 players including a first-timer" (2 players, first-timer not confirmed) and "Q11–15 answered" (partly: see notes). Don't change code or numbers. Commit: "Stage 2 playtest record".
Notes: 2 players (designer + 1). Under 20 min per game, no crashes. Designer won 3/3 (~¥300k vs ~¥180k) as first and second mover: rival too easy (main finding, to be fixed in S4). Fights understood after reading the banner, but "YOU HELD" was unclear and "raid" is used for both police and gangs (renamed "Attack" in S4). Police raid came as a surprise (projection added in S4). Screen didn't fit a MacBook window. Recruit stepper kept its count after recruiting. A closed business tile showed "Under construction". Designer kept many free gang members and was never attacked by the rival.
```
