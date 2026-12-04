# Ninkyō 任俠 — Handoff Note v5 (Stage 2 Raid built → playtest review)
*Nov 11, 2026 · read this first · replaces v4 as the current note (older notes stay as history)*

## A. Simple steps (in order)
1. **Playtest** (you + 3 players, one first-timer): `cd ~/Desktop/"Game design project 4"/ninkyo-game` → `npm run dev` → open the address (no `?seed=`). Don't explain fights in advance. Fill in one note template per player (section G).
2. **New design chat** in the "Game Design" project, folder `Game design project 4` linked. First message: see section H. Then paste the playtest notes.
3. The design chat decides the fixes → Numbers v14 / GDD v3.1 if needed → a Claude Code prompt (milestone **S4**, fixes) saved in `Design/` with files in `ninkyo-game/designer-inbox/S4/`.
4. **Claude Code** (desktop app → Code tab → folder `ninkyo-game`, **new session per milestone**): *"Read CLAUDE.md and docs/build-plan.md. We're on milestone S_. Show me your plan before changing anything."* then paste the prompt.
5. Optional now, in a new Claude Code session, to record the playtest: see section I.
6. After fixes: **Stage 3** (art, sound, polish). Stage 2 "depth" features are **parked** for later (section E).

## B. Where things are (`Desktop/Game design project 4/`)
| Folder | Current files |
|---|---|
| `Design/` | `Ninkyo_GDD_v3.0_2026-11-10.md` · `Ninkyo_Stage2_Rule_Decisions_v2_2026-11-10.md` · `Ninkyo_Stage2_Definition_of_Done_2026-11-10.md` · `Ninkyo_Stage2_Build_Plan_2026-11-10.md` · `Ninkyo_CLAUDE_md_v4_2026-11-10.md` · prompts S1, S2, S3 · `Ninkyo_Stage2_Depth_Parked_2026-11-10.md` · this note |
| `Numbers/` | `Ninkyo_Numbers_v13_2026-11-10.xlsx` + `export_v13/` (game-data.json, test-plans.json) |
| `Simulations/` | `v11_sim/` (engine copy + fights; read `HOW_TO_RUN.md`; `scripts/f4.ts` = full fight check, `scripts/bully.ts` = Village-raid exploit probe) · `Ninkyo_Sim_Report_v11_2026-11-10.md` + `v11.1` · `build_numbers_sheet_v13.py` · `export_game_data_v13.py` · `v10_sim/` (Stage 1 reference, unchanged) |
| `ninkyo-game/` | The game (git). Stage 1 `3c025ae` · **S1 `39b64f9` · S2 `8e82d8e` · S3 `5f79b55`** · 421 tests pass · docs: `GDD_v3.0.md`, `Stage2_Definition_of_Done.md`, `Stage2_DoD_report.md` (all boxes ticked except the playtest), playtest sheet in `Stage1_DoD_report.md` (questions g–k = GDD Q11–15) |

All design docs are also in the "Game Design" project.

## C. Where we are (Nov 11)
- **Stage 1** finished and playtested. **Stage 2 v1 (Raid)** designed, simulated, built (S1 engine, S2 rival fights, S3 screens) and committed. **Next: the Stage 2 playtest.**
- **Raid rules (GDD v3.0 §11, data v13 `fights`):** free gang members fight, 1 a month from month 3, no other limit · targets: open businesses, guarded Village/Shops · Defense = staff + **1.5** × free · win chance A² ÷ (A² + (1.35 D)²) · ¥200 per fighter · losses for good (free first) · won: target closed 2 paydays + loot this month's line (defender's cash untouched) · attacker Suspicion **+20/+30/+40…** (rising, chosen instead of a cooldown) · Trust −4, −10 more for a Village, −2 more next to a Village · orders secret, cancelled = refunded.
- **Rival fights:** strikes back (≥ 50%) · raids your venues/dens when you have ≤ 1 free (≥ 60%, worth ≥ ¥8,000, gain ≥ 1.5× cost) · war chest = your lowest free count over the last 2 months (1–5) · dismisses above it · never raids Villages/Shops.
- **Balance (game's own `npm run balance`, 2,000 games = design sims exactly):** first mover **50.5%** (48.9% fights off) · **2.96 fights/game** (88% of games have one) · police raids 0.39 per family · bankruptcies 0% · 34% of fights in months 13–18 · raid targets: venues 81%, dens 19% · town 90% owned month 13.5 (12.4 without fights).
- **Player styles vs the rival (sims):** peaceful 43.7% · guarded 46.9% · raider with no defense 37.3% · raider + 2 free 44.4% · adaptive 51.9%.

## D. Known open points (bring to the playtest review)
1. **First-timer who never keeps a free gang member** gets raided ~2× a game, wins ~44%. Levers: rival raids only from month 6, or Easy mode.
2. **Fewer fights late** with rising Suspicion (34% in months 13–18). Lever: step +5 instead of +10.
3. **S2 finding:** the rival dismisses its 2 starting free gang members in month 1 (war chest 0 before month 3), then must hire all staff for a month-1 venue; in auto-play vs a random raiding player it went bankrupt 3/100 games (0/2,000 mirror). **Not an exploit:** a player who keeps raiding rival Villages loses ~76% (Trust 0); `scripts/bully.ts`. Possible fixes kept on file: no dismissing before month 3, or keep enough men for a business opening next month.
4. **Rival venue "Ready · needs 3"** waits in ~48% of games, with or without fights (Stage 1 behaviour from the month-1 venue opener). Watch whether it makes the rival look weak.
5. **S3 notes:** the result banner sits over the top row of the map; the Guard button (unguarded Village/Shops) is tested only by code, never seen in the browser.
6. **GDD wording fix for the next version:** §11.6 says "Empty spaces 90% owned ~month 13.5"; it is the **whole town** 90% owned (Empty spaces 90% at ~11.8).
7. Still from Stage 1: the rival plays safe (a 1-month-reserve player wins ~81%); months 13–18 feel (GDD Q8); the venue-in-month-1 opener (now also the favourite raid target).

## E. Parked for later (Stage 2 "depth", `Design/Ninkyo_Stage2_Depth_Parked_2026-11-10.md`)
Takeover · Event cards · Adjacency rules · Upgrade cards (pick 1 of 3). Not designed or simulated. First guess at order: event cards → Takeover → upgrade cards → adjacency. Stage 3 should already design a card frame and leave room on tiles for ownership changes and neighbour markers. **Art direction for Stage 3** (Showa style, palette, type, tiles, 4 customer characters) can start in parallel with the playtest.

## F. How Tata wants to work
- Show a plan and wait for OK before multi-step work. Ask before big tasks. Challenge ideas, flag risks honestly.
- **Never overwrite or delete files: make a new version** (GDD v3.1, Numbers v14…). Keep every file consistent after a decision.
- Never let numbers change silently: sheet → export → `ninkyo-game/designer-inbox/<milestone>/` (+ README saying where each file goes) → Claude Code moves them in → `npm run balance` (varied habits 47–53%, with fights: ~3 fights/game, police ≤ 0.6, bankruptcies ≤ 1%).
- Simulate in the engine copy (`Simulations/v11_sim`) before handing rules to Claude Code; check the sheet, the export and the sim match. After changing the sim, **copy the changed files back to the folder** (v11_sim was once out of date).
- Match Tata's language (English / Thai / mix). Plain, concise explanations.
- Claude Code prompts: paste-ready in a code block **and** saved as a file in `Design/`.

## G. Playtest note template (one per player)
```text
Player: ___ (first time? yes/no)    Time for 18 months: ___ min    Crash? ___
Won or lost, final Net Worth vs rival: ___
Fights: how many they ordered ___ · how many the rival did ___ · could they explain why each was won or lost? ___
Q11 Fights felt like big moments or noise? Too many / too few?
Q12 Did they keep a free gang member? Did being raided feel harsh or fair?
Q13 Did they notice the rising Suspicion before confirming? Did they bribe to keep fighting?
Q14 Did they raid a Village? How did the Trust hit feel?
Q15 Did the rival feel fair in fights?
Months 13–18: interesting or dragging?
Where they got stuck / what confused them:
What they liked most:
```
Most important lines if short on time: time, crash, understood the fights, Q11, Q12.

## H. First message for the new design chat
```text
We're reviewing the Stage 2 (Raid) playtest of Ninkyō. Read these from the project first: claude/Ninkyo_Handoff_v5_2026-11-11.md, claude/Ninkyo_GDD_v3.0_2026-11-10.md and claude/Ninkyo_Stage2_Definition_of_Done_2026-11-10.md (also claude/Ninkyo_Sim_Report_v11.1_2026-11-10.md if you need the balance details). My files are in the folder "Game design project 4"; the simulation engine is in Simulations/v11_sim (read its HOW_TO_RUN.md). Confirm you understand where we are, then wait: I'll paste the playtest notes next.
```

## I. Optional: record the playtest in the game repo (new Claude Code session)
```text
Read CLAUDE.md. The designer has finished the Stage 2 playtest. Update docs/Stage2_DoD_report.md: add a short "Playtest (Nov 2026)" section with the notes I paste below, and tick the playtest boxes only where my notes show they pass (first-time player finished 18 months in 45 minutes or less without help; no crash in any full game; every player saw at least one fight and could explain it; questions Q11–15 answered). Don't change code or numbers. Commit: "Stage 2 playtest record". My notes:
[paste your notes here]
```
