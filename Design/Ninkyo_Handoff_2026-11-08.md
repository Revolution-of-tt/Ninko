# Ninkyō 任俠 — Handoff Note for a New Design Chat
*Nov 8, 2026 · Read this first, then GDD v2.0*

## What this project is
- Tata's Parsons creative project: **Ninkyō 任俠**, a single-player, turn-based yakuza management game (Showa era, 12 months, ~25 min), built 100% with Claude Code.
- **Two kinds of chats:**
  - **Claude Code** (desktop app → Code tab → folder `ninkyo-game`) writes the code. One session per milestone or task.
  - **Design chat** (this kind, in the "Game Design" project, linked to the folder `Game design project 4`) does design decisions, simulations, the numbers sheet, the GDD, reviews of screenshots, and paste-ready prompts for Claude Code.

## Where things are
**Computer folder:** `Desktop/Game design project 4/`

| Folder | What's inside | Latest |
|---|---|---|
| `Design/` | GDD versions, Definition of Done, tech setup guide | `Ninkyo_GDD_v2.0_2026-11-08.md`, `Ninkyo_Stage1_Definition_of_Done_v4_2026-11-08.md` |
| `Numbers/` | Numbers sheet versions (all game numbers + balance sims) | `Ninkyo_Numbers_v9_2026-11-08.xlsx` |
| `Simulations/` | Python sims, sheet builders, `export_game_data.py` (sheet → `data/game-data.json` + `docs/test-plans.json`) | `build_numbers_sheet_v9.py` |
| `ninkyo-game/` | The game (git repo, built by Claude Code) | see below |

**Inside `ninkyo-game/`:** `CLAUDE.md` (rules for Claude Code) · `data/game-data.json` (every number, v9) · `docs/GDD_v2.0.md` · `docs/screens.md` · `docs/build-plan.md` · `docs/Stage1_Definition_of_Done.md` · `docs/Stage1_DoD_report.md` (with the playtest sheet) · `docs/test-plans.json`.

**Project "Game Design":** copies of every GDD, DoD, CLAUDE.md, build plan, tech guide, and this note.
**Wireframes:** design canvas "Ninkyō Stage 1 Wireframes" (claude.ai artifact DN3wTbcHQSQ1MsaJku92JN).

## Where we are (Nov 8)
- **Stage 1 build: milestones M0–M9 all done.** Plus R1 (coin flip + land boom), M7 fixes, roads animation, and the payday/Dismiss change (git commit `e86779e`).
- **Balance:** first mover wins 51.1% (target 47–53%), town fills ~month 11.5 (target 11+). Scripted plans match the sheet (Honest ¥93,627, Greedy ¥79,735).
- **Docs update (GDD v2.0, data v9) is written into the folder but not yet committed.** Next Claude Code prompt: "Designer update" (read docs, run tests + balance, update the DoD report, commit).
- **Then:** playtests with 2–3 people (`npm run dev`, playtest sheet in `docs/Stage1_DoD_report.md`).
- **Then:** decide Easy mode / UX fixes from playtests → plan **Stage 2 (fights)**, using GDD §11 and the `fights_stage2` data.

## Key decisions to remember (details in GDD v2.0)
- **Payday at the start of the month.** Spend only cash in hand. Anything that earns this month pays the moment you get it. Only payday can take cash below ¥0 → warning; still below at End month = Bankrupt.
- **Dismiss** free gang members (salary back this month, recruit cost not). The rival never dismisses.
- **Rival:** same rules, **no action limit** (knob = 99), keeps 2 months of salaries in reserve.
- **Coin flip** for turn order; first mover starts with ¥9,350; **land boom** +5% per block bought.
- **Raids:** the most suspicious open business (incl. ×1.5), tie = newest; the block stays as an empty space.
- Watched-space ×1.5 only for Suspicion going up.
- Stage 3: customer dots become 4 walking character types (sprite notes in GDD §21).

## How Tata wants to work
- Show a plan and wait for OK before multi-step work. Ask before big tasks.
- **Never overwrite or delete files: make a new version** (GDD v2.1, Numbers v10…). Keep every file consistent after a decision.
- Never let numbers change silently: change the sheet → re-export → tell Claude Code → run `npm run balance`.
- Challenge ideas and flag risks honestly. Match Tata's language (English / Thai / mix). Plain, concise explanations.
- Prompts for Claude Code must be paste-ready, in a code block.
