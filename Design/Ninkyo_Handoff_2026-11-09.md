# Ninkyō 任俠 — Handoff Note for a New Design Chat (v2)
*Nov 9, 2026 · Read this first, then GDD v2.2 · replaces nothing: the Nov 8 note stays as history*

## What this project is
- Tata's Parsons creative project: **Ninkyō 任俠**, a single-player, turn-based yakuza management game (Showa era, **18 months**, ~35–40 min first game), built 100% with Claude Code.
- **Two kinds of chats:**
  - **Claude Code** (desktop app → Code tab → folder `ninkyo-game`) writes the code. One session per milestone or task.
  - **Design chat** (this kind, in the "Game Design" project, linked to the folder `Game design project 4`) does design decisions, simulations, the numbers sheet, the GDD, reviews of screenshots, and paste-ready prompts for Claude Code.

## Where things are
**Computer folder:** `Desktop/Game design project 4/`

| Folder | What's inside | Latest |
|---|---|---|
| `Design/` | GDD versions, Definition of Done, CLAUDE.md copies, Claude Code prompts, handoff notes | `Ninkyo_GDD_v2.2_2026-11-09.md`, `Ninkyo_Stage1_Definition_of_Done_v5_2026-11-09.md`, `Ninkyo_ClaudeCode_Prompt_R2_2026-11-09.md` |
| `Numbers/` | Numbers sheet versions + exports | `Ninkyo_Numbers_v10_2026-11-09.xlsx`, `export_v10/` (game-data.json + test-plans.json) |
| `Simulations/` | Sheet builders, exporters, reports, the v10 simulation engine | `build_numbers_sheet_v10.py`, `export_game_data_v10.py`, `Ninkyo_Sim_Report_v10.1_2026-11-09.md`, `v10_sim/` |
| `ninkyo-game/` | The game (git repo, built by Claude Code) | still v9 rules; R2 files waiting in `designer-inbox/R2/` |

**Project "Game Design":** copies of every GDD, DoD, CLAUDE.md, report, prompt and this note.
**Wireframes:** design canvas "Ninkyō Stage 1 Wireframes" (claude.ai artifact DN3wTbcHQSQ1MsaJku92JN).

## Where we are (Nov 9)
**Stage 1 (v2.1 rules) is built:** M0–M9 done, 212 tests passing.

**Playtest (Tata, Nov 9).** Games took ~6 minutes, and 12 months was too short for long investments. Tata asked for:
- selling land
- converting businesses
- no guard on empty land
- staff on opening
- a longer game

**Simulations (v10 report, corrected in v10.1)** run on a copy of the game's own engine; the gate passed (identical to the shipped game).

**Decisions taken (Set 1):**
- 18 months · start ¥12,000 · first mover ¥11,150
- Empty space ¥1,500 and no guard while empty · land boom 9%
- Gambling den ¥10,000 and +12 Suspicion a month
- Selling: 3% agent fee; a sale undoes one purchase's boom
- Converting: 25% of the old build cost + 1 month of demolition
- Staff on opening
- Net Worth counts Empty spaces at sale value
- Rival: fees High at 95 / Low at 80 · no business that can't earn 4 months · converts when it can earn 2× · staffs first · never sells · keeps a 2-month reserve (= Normal)
- First-game target: ≤ 40 minutes

**Numbers sheet v10 is built.**
- The Honest/Greedy sims run 18 months and now apply police raids.
- The engine copy matches them exactly (0.000%).
- Results: Honest ¥178,523, Greedy ¥166,313.

**Balance:**
- First mover wins **50.0% with varied habits**, which is now the pass/fail check.
- With identical bots it's a knife-edge (31% → 71% between ¥11,200 and ¥11,250): info only.

**Next:**
1. Tata pastes the R2 prompt into Claude Code.
2. Check `npm run balance` (varied habits, 47–53%).
3. Playtest again with 2–3 people (≤ 40 min, plus the new questions in GDD §19).
4. Then decide Easy/Hard modes and UX fixes → plan **Stage 2 (fights)**. The fight sims must be re-run on the v2.2 economy first.

## Key decisions to remember (details in GDD v2.2)
- **Payday at the start of the month.** Spend only cash in hand. Anything that earns this month pays the moment you get it (a block when bought, a business when staffed). Only payday can take cash below ¥0 → warning; still below at End month = Bankrupt.
- **Dismiss** free gang members (salary back this month, recruit cost not). The rival never dismisses and never sells.
- **Coin flip** for turn order; first mover starts with ¥11,150; **land boom** +9% per block bought, −1 step per sale.
- **Raids:** the most suspicious open (staffed) business, incl. ×1.5, tie = newest; the block stays as an empty space.
- Watched-space ×1.5 only for Suspicion going up.
- Stage 3: customer dots become 4 walking character types (sprite notes in GDD §21).

## How Tata wants to work
- Show a plan and wait for OK before multi-step work. Ask before big tasks.
- **Never overwrite or delete files: make a new version** (GDD v2.3, Numbers v11…). Keep every file consistent after a decision.
- Never let numbers change silently: change the sheet → re-export → tell Claude Code → run `npm run balance` (varied habits).
- Challenge ideas and flag risks honestly. Match Tata's language (English / Thai / mix). Plain, concise explanations.
- Prompts for Claude Code must be paste-ready, in a code block.
