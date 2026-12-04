# Ninkyō 任俠 — Handoff Note v4 (Stage 2 designed → build S1–S3)
*Nov 10, 2026 · read this first · older handoff notes stay as history*

## A. Simple steps (in order)
1. **Claude Code, milestone S1** (desktop app → Code tab → folder `ninkyo-game`, **new session**): paste the prompt in `Design/Ninkyo_ClaudeCode_Prompt_S1_2026-11-10.md`. The files it needs are already in `ninkyo-game/designer-inbox/S1/`. Read its plan, reply OK.
2. When S1 is committed: **new session**, paste `…Prompt_S2…`. Check the balance numbers it prints (first mover 47–53%, ~3 fights per game). If they're far off the design sims, bring the report to the design chat before S3.
3. When S2 passes: **new session**, paste `…Prompt_S3…`. Then play a game in the browser with at least one fight.
4. **Playtest** with 3 people (one first-timer): time, crashes, did they understand fights, GDD v3.0 §19 Q11–15, how months 13–18 felt. Bring the notes to a new design chat.

## B. Where things are (`Desktop/Game design project 4/`)
| Folder | Current files |
|---|---|
| `Design/` | `Ninkyo_GDD_v3.0_2026-11-10.md` · `Ninkyo_Stage2_Rule_Decisions_v2_2026-11-10.md` · `Ninkyo_Stage2_Definition_of_Done_2026-11-10.md` · `Ninkyo_Stage2_Build_Plan_2026-11-10.md` · `Ninkyo_CLAUDE_md_v4_2026-11-10.md` · Claude Code prompts S1, S2, S3 · this note |
| `Numbers/` | `Ninkyo_Numbers_v13_2026-11-10.xlsx` + `export_v13/` |
| `Simulations/` | `v11_sim/` (engine copy + fights; `HOW_TO_RUN.md`) · `Ninkyo_Sim_Report_v11_2026-11-10.md` + `v11.1` · `build_numbers_sheet_v13.py` · `export_game_data_v13.py` · `v10_sim/` (unchanged) |
| `ninkyo-game/` | The game (git), Stage 1 at `3c025ae`. `designer-inbox/S1/` waiting for S1 |

All docs are also in the "Game Design" project.

## C. Stage 2 rules in one breath (GDD v3.0 §11)
Raid only · free gang members fight, 1 a month from month 3 · targets: open businesses, guarded Village/Shops · Defense = staff + 1.5 × free · win chance A² ÷ (A² + (1.35 D)²) · ¥200 per fighter · losses for good (free first) · won: target closed 2 paydays + loot this month's line · attacker Suspicion +20/+30/+40… · Trust −4 (−10 more Village, −2 more next to a Village) · secret orders, cancelled = free · rival: strikes back, raids big targets when you have ≤ 1 free, war chest = your lowest free over 2 months (1–5), dismisses above it.

## D. Balance (design sims, v13, varied habits)
First mover 50.5% (48.9% fights off) · 2.96 fights/game · player styles vs rival 37–52% · police raids 0.39 per family · bankruptcies 0%.

## E. Watch in the playtest
A first-timer who never keeps a free gang member is raided ~2× and wins ~44% · fewer fights in months 13–18 (34%) · humans may time raids better than bots · the venue-in-month-1 opener is the favourite raid target.

## F. How Tata wants to work (unchanged)
Plan first, wait for OK · never overwrite: new versions · numbers only via sheet → export → designer-inbox → Claude Code → `npm run balance` · simulate in the engine copy before handing rules to Claude Code · challenge ideas · match Tata's language · prompts paste-ready and saved in `Design/`.
