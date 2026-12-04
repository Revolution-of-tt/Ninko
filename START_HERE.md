# Ninkyō 任俠 — START HERE

A single-player, turn-based strategy game in the browser. You are the boss of a yakuza family in Showa-era Japan (1950s–60s). Over **18 months** you buy blocks in a random 8×5 town, hire gang members, build businesses, attack the rival family and try to finish with the higher **Net Worth**, without making the townspeople suffer (Trust).

Designer: Tata (Parsons, Strategic Design & Management). Built with AI: design chats (Claude) write the rules, numbers and prompts; Claude Code builds the game.

## 1. What's in this repository
| Folder | What |
|---|---|
| `ninkyo-game/` | **The game** (Vite + React + TypeScript), with its full git history (Stage 1 → S5d). Read `ninkyo-game/CLAUDE.md` first. |
| `ninkyo-game/designer-inbox/` | Files waiting to be moved into the game per milestone, each with a README. **`S6a/` is the next one (not built yet).** |
| `Design/` | Game Design Docs (latest **`Ninkyo_GDD_v3.4_2026-12-01.md`**), Claude Code prompts, handoff notes, playtest notes, specs |
| `Numbers/` | The numbers sheets (latest **`Ninkyo_Numbers_v17_2026-12-01.xlsx`**) and their exports (`export_v17/game-data.json`) |
| `Simulations/` | The balance simulator (latest **`v15_sim/`**), exploration checkpoints (findings) and the scripts that build the sheet and export the data |
| Root files | First GDD (v1.4), class deliverables (Game Design 4 PDF, second playtest milestone) |

## 2. Where the project stands (Dec 4, 2026)
- **Game:** S5d is built and committed (small UI changes). Data in the game: **v16**. Before that: S5a (guided first game), S5b (stronger rival at the top tiers), S5c (grey-block bonus, stall as a stepping stone).
- **Next to build: S6a.** Takeover from month 13 and the Olympic contract. Data **v17**, GDD **v3.4**.
  - Files: `ninkyo-game/designer-inbox/S6a/`
  - Prompt (paste into Claude Code): `Design/Ninkyo_ClaudeCode_Prompt_S6a_2026-12-01.md`
- **Then:** play 2–3 games, then the **final class playtest on Dec 9**. Questions to ask testers: GDD v3.4 §19.
- **After that:** Stage 3 (art, walking customers, sound, story intro).
- **Best summary of the current state:** `Design/Ninkyo_Handoff_v10_2026-12-01.md` (then the UI note `Design/Ninkyo_Handoff_UI_S5d_2026-12-02.md`).

## 3. Run the game
```bash
cd ninkyo-game
npm install
npm run dev        # open the URL it prints
npm test           # all tests
npm run balance    # per-tier balance check against docs/balance-targets-*.json
```
Playtest helpers in the address bar: `?seed=1` (same town every time), `?tier=6` (rival rank 1–6). The Title screen has "Reset rival rank" and "Reset guide and tips" links.

## 4. Run the simulations
```bash
cd Simulations/v15_sim
npm init -y >/dev/null; npm i -D tsx@4 typescript@5      # node_modules are not in the repo
export DATA=../../Numbers/export_v17/game-data.json
FIX=1 npx tsx scripts/hregress_v17.ts 500               # or see HOW_TO_RUN.md for every script
```
Read `Simulations/v15_sim/HOW_TO_RUN.md`. It lists every script, newest first. The `v13_sim` and `v14_sim` folders are older copies, kept for history; their `node_modules` were links and are not included.

## 5. How the work flows (please keep this)
1. **Design chat** (Claude, with the project files): playtest notes → sims → decision → new **numbers sheet** version → export → files in `ninkyo-game/designer-inbox/<milestone>/` with a README → a **paste-ready Claude Code prompt** saved in `Design/`.
2. **Claude Code** (in `ninkyo-game/`): reads `CLAUDE.md` + the inbox README, **shows a plan and waits for OK**, builds, runs `npm test`, `npm run build`, `npm run balance` (must match the targets), writes `docs/<milestone>_report.md`, commits.
3. **Playtest**, then notes go back to step 1.

House rules:
- **Never overwrite a file: make a new version** (e.g. GDD v3.4 → v3.5, Numbers v17 → v18).
- **Every game number lives in `data/game-data.json`**, which comes from the numbers sheet. Never hard-code numbers in the game.
- **Simulate before changing rules.** The sheet, the export and the sim must agree.
- **Keep the game simple.** Extra rules have been rejected several times.

## 6. Start a new design chat
Give Claude this repository's `Design/` and `Simulations/` files, then:
```text
We're continuing Ninkyō. Read Design/Ninkyo_Handoff_v10_2026-12-01.md first, then Design/Ninkyo_GDD_v3.4_2026-12-01.md. The sim engine is Simulations/v15_sim (read its HOW_TO_RUN.md). S6a status: [built / not yet]. Playtest notes: [notes or "none yet"]. Start by confirming where we are, then show me your plan and wait for my OK.
```
