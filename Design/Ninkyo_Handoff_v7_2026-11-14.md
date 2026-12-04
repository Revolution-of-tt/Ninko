# Ninkyō 任俠 — Handoff Note v7 (Stage 2 review finished → S4a + S4b)
*Nov 14, 2026 · read this first · replaces v6.1 as the current note (v6.1 kept as history)*

## A. Simple steps (in order)
1. **Claude Code, S4a** (desktop app → Code tab → folder `ninkyo-game`, new session): paste the prompt in `Design/Ninkyo_ClaudeCode_Prompt_S4a_2026-11-14.md`. Files are already in `ninkyo-game/designer-inbox/S4/` (see its README).
2. **Claude Code, S4b** (new session, after S4a is committed): paste `Design/Ninkyo_ClaudeCode_Prompt_S4b_2026-11-14.md`.
3. **Re-playtest:** Tata (can he still beat tier 6 with dens + attacks?) and **one first-timer** (do they win some games at tiers 1–2?). Notes back to a design chat.
4. Then **Stage 3** (art, sound, polish). Stage 2 "depth" stays parked.

## B. Where things are (`Desktop/Game design project 4/`)
| Folder | Current files |
|---|---|
| `Design/` | **GDD v3.1** · prompts **S4a**, **S4b** · this note (v7) · older versions unchanged |
| `Numbers/` | **`Ninkyo_Numbers_v14_2026-11-14.xlsx`** + **`export_v14/`** (current data) |
| `Simulations/` | **Sim Report v12** · Exploration Checkpoints 1, 2, 3, 3b, 4, 5 · `build_numbers_sheet_v14.py` · `export_game_data_v14.py` · **`v13_sim/`** (current engine copy; read its `HOW_TO_RUN.md`) · `v12_sim/` and older unchanged |
| `ninkyo-game/` | The game (git), still on S3 `5f79b55` with data v13. New, untracked: `designer-inbox/S4/` |

## C. What was decided (Nov 11–14)
| Topic | Decision |
|---|---|
| Difficulty | One difficulty, no menu. **Rival rank between games:** win = one tier up, loss = one tier down, first game tier 1, shown as "Rival rank N of 6" |
| Rival | **Rival v2, six tiers** (`rivalTiers` in the data; GDD §10.1). Top tier: saves less, builds bigger, scaled defence, attacks when it is worth it, plays differently when behind or ahead |
| Early game | **Venue from month 4, den from month 6**; bars free. No other new rule (Tata: no taking turns, no land cap) |
| Converting | **No demolition month** (25% fee stays) |
| Head start | First mover starts with **¥10,600** (tiers 1–3) / **¥10,200** (tier 4) / **¥9,800** (tiers 5–6); was ¥11,150 |
| Fights | Numbers unchanged. Word: **"Attack"**; "police raid" stays |
| Stall | No number change; "Pays back in ~N months on land you own" in the build panel |
| Playtest fixes | All items of Handoff v6.1 section C are in the S4a prompt |

## D. What the sims say (Sim Report v12, export v14)
- Player win % by tier: first-timer models 26–79% (tier 1) → 0–9% (tier 6); strong styles 88–98% (tier 1) → 31–51% (tier 6). Best counter-style found against tier 6: 53%.
- Fights: 0.9–2.8 a game against strong play; the rival starts most of them. No rival bankruptcies. Police raids ≤ 0.47 per family.
- Town 90% owned around month 13.3 (was 11.9).
- Gates: validator 0 · `plancheck` 0.000% · tiers in the export = the sim's tiers.

## E. Open points (watch in the re-playtest)
1. **Tier 3 → 4 is steep** for mid-level play (a careful player: 40% → 5%). Tiers are data: add one or two in between.
2. **First-timer numbers come from model players.** The real test is a first-timer.
3. **The designer's den + attack style is not covered by any bot** (bots manage Suspicion badly). If Tata still wins every game at tier 6, the rival needs den and Suspicion habits.
4. **Venues and dens are rarer in the sims** (about 1.2 per family, was 2.0).
5. **The head start is large and sensitive** (¥2,200 at the top tier; ±¥50 ≈ ±4 points).
6. **The top tier charges High fees all game and never buys Villages:** does that read well for a "ninkyō" rival?
7. **`npm run balance` gets a new definition in S4b** (per-tier runs against `balance-targets-v14.json`); the old mirror gate gives 53.3% for tier 1 and is information only.

## F. How Tata wants to work (unchanged)
- Show a plan and wait for OK before multi-step work. Ask before big tasks. Challenge ideas, flag risks honestly.
- **Never overwrite or delete files: make a new version.** Keep every file consistent after a decision.
- Numbers never change silently: sheet → export → `designer-inbox/` (+ README) → Claude Code moves them in → `npm run balance`.
- Simulate before handing rules to Claude Code; sheet, export and sim must match.
- Match Tata's language (English / Thai / mix). Plain, concise. Keep the game simple: he rejected extra rules twice (taking turns, land cap).
- Claude Code prompts: paste-ready in a code block **and** saved as a file in `Design/`.

## G. How to run the sims
`Simulations/v13_sim/HOW_TO_RUN.md`. On the Mac shell: `cd Simulations/v13_sim && npm i -D tsx@4 typescript@5 && export DATA=../../Numbers/export_v14/game-data.json && npx tsx scripts/hfinal.ts 300`. About 2.5 ms per game. Main tools: `hsearch.ts` (best player style against a rival), `hrsearch.ts` (best rival against a panel), `hself.ts` (self-play per rule variant), `hfair.ts` (fairness with a pool of styles), `hmatrix.ts` (style vs style, dominant builds), `hladder.ts` / `hfinal.ts` (ladders).

## H. First message for the next design chat (after the re-playtest)
```text
We're continuing Ninkyō after milestone S4 (S4a + S4b) and the re-playtest. Read claude/Ninkyo_Handoff_v7_2026-11-14.md from the project first, plus claude/Ninkyo_GDD_v3.1_2026-11-14.md and claude/Ninkyo_Sim_Report_v12_2026-11-14.md. My files are in the folder "Game design project 4"; the simulation engine is Simulations/v13_sim (read its HOW_TO_RUN.md). Here are my playtest notes: [notes]. Start by confirming where we are, then show me your plan and wait for my OK.
```
