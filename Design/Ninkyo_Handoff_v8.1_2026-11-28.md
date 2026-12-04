# Ninkyō 任俠 — Handoff Note v8.1 (after the S4 playtests → S5a built, S5b ready)
*Nov 28, 2026 · read this first · replaces v7 as the current note (v7 kept as history)*

> **Update (Nov 28, later): Step 4 done.** S5b built (`2ee5376`). Step 4 → **Checkpoint 8**: stall gets no buff (its role as a placeholder is shown instead), grey blocks get a light bonus (Port bar ×1.2, Offices restaurant ×1.2, Factory stall ×1.5), every rival tier picks where to build. Data **v16** (`Numbers/export_v16`), **GDD v3.3**, prompt **`Design/Ninkyo_ClaudeCode_Prompt_S5c_2026-11-28.md`**, inbox `designer-inbox/S5c/`. Sim: `v14_sim` (current data v16). **Next: S5c in Claude Code → playtest (strongly advised) → Step 5.**

## A. Simple steps (in order)
1. **Claude Code, S5b** (new session in `ninkyo-game`): paste `Design/Ninkyo_ClaudeCode_Prompt_S5b_2026-11-28.md`. Files are in `ninkyo-game/designer-inbox/S5b/` (README first).
2. **Re-playtest:** 2–3 **new first-timers** with the guided first game (no explaining) + Tata a few games (does the rank settle at 4–5? does the top rival feel like a rival?).
3. Design chat: **Step 4** (street stall role, Port/Offices functions) and **Step 5** (Takeover, hidden free gang members, late-game opportunities that make selling worth it). Then Stage 3.

## B. Where things are (`Desktop/Game design project 4/`)
| Folder | Current files |
|---|---|
| `Design/` | **GDD v3.2** · **S5a spec** + prompt **S5a** (built) · prompt **S5b** · this note (v8) · older versions unchanged |
| `Numbers/` | **`Ninkyo_Numbers_v15_2026-11-28.xlsx`** + **`export_v15/`** (current data) |
| `Simulations/` | **Checkpoints 6** (designer-style bot) and **7** (rival fixes) · `build_numbers_sheet_v15.py` · `export_game_data_v15.py` · **`v14_sim/`** (current engine copy; `HOW_TO_RUN.md`) · `v13_sim/` and older unchanged |
| `ninkyo-game/` | Game (git) on **S5a `fce9824`** (guided first game, clarity pass; data still v14). Untracked: `designer-inbox/S4/`, `S5a/`, `S5b/` |

## C. What was decided (Nov 20–28)
| Topic | Decision |
|---|---|
| First-timers (3 testers, all lost game 1) | **Guided first game** + one-time tips + clarity pass = **S5a, built** (−29% words, colour code, result preview, rival replay) |
| Rival tiers 4–6 | **Shops first from month 8 · attack whenever worth it (no "≤ 4 free" gate) · late push from month 13** (data v15, S5b) |
| Rival chip | "Rival hired 10 men · its Defense +15 on every block" |
| Sim bug | Attack Suspicion timing fixed in v14_sim (`simFixAttackerIncome`); balance targets v15 use it |
| Order of the remaining work | Step 4 stall + grey blocks · Step 5 Takeover, hidden free gang members, late-game/selling · story intro in Stage 3 |

## D. What the sims say (Checkpoints 6–7)
- **Tata v2 bot** (Low fees, 2–3 dens, war chest built **late**, restaurants + bribes): 54% at tier 5, 49% at tier 6 (v14), like the designer.
- **v15 rival:** that bot 75 → 70% (tier 4), 57 → 49% (tier 5), **54 → 41%** (tier 6). Rival gets 1.5 of 2 Shops; attacks on that style 0.3 → 0.6 a game (0.4 in months 13–18). Tiers 1–3 unchanged. Rival losses 0. Gates: validator 0 · `plancheck` 0.000% · export tiers = sim tiers.
- **A big war chest still deters attacks** (1.5 Defense per free man on every block); a bolder rival loses more. More fights need a rule change (Step 5).

## E. Open points
1. Fights against strong play 1.4–2.2 a game (target 2–4: only tier 4).
2. Police raids are easy to avoid for a skilled player (designer 0; bots ~0.5).
3. Tier 3 → 4 cliff unchanged.
4. Street stall has no role; Port/Offices have no function; selling has no reason; last months thin.
5. Guided first game not yet tested with real first-timers.

## F. How Tata wants to work (unchanged)
Plan first and wait for OK · challenge ideas, flag risks · never overwrite: new versions · numbers: sheet → export → `designer-inbox/` → Claude Code → `npm run balance` · simulate before rules · match Tata's language, plain and concise · keep the game simple · Claude Code prompts paste-ready + saved in `Design/`.

## G. How to run the sims
`Simulations/v14_sim/HOW_TO_RUN.md`. `cd Simulations/v14_sim && export DATA=../../Numbers/export_v15/game-data.json` then e.g. `FIX=1 npx tsx scripts/hstep3.ts results/step3_final.json 300 4,5,6` (rival variants vs `results/ladder_step3.json`, incl. Tata v2) · `npx tsx scripts/hfinal.ts 500 results/ladder_tata.json` · `FIX=1 npx tsx scripts/hregress.ts 500` (balance targets).

## H. First message for the next design chat
```text
We're continuing Ninkyō after S5a + S5b and the re-playtest. Read claude/Ninkyo_Handoff_v8_2026-11-28.md from the project first, plus claude/Ninkyo_GDD_v3.2_2026-11-28.md and claude/Ninkyo_Explore_Checkpoint7_RivalFixes_2026-11-28.md. My files are in the folder "Game design project 4"; the simulation engine is Simulations/v14_sim (read its HOW_TO_RUN.md). Playtest notes: [notes]. Next is Step 4 (street stall role, Port/Offices) and Step 5 (Takeover, hidden free gang members, late-game opportunities). Start by confirming where we are, then show me your plan and wait for my OK.
```
