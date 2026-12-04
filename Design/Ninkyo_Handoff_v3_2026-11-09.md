# Ninkyō 任俠 — Handoff Note v3 (end of Stage 1 → start of Stage 2)
*Nov 9, 2026 · Read this first, then `Ninkyo_Stage2_Kickoff_Brief_2026-11-09.md`, then GDD v2.4 · older handoff notes stay as history*

---

## A. Simple steps (do these in order)

### Step 1 — Before you close this chat (2 minutes)
- Nothing left to do here. Everything below is saved in the folder and in the "Game Design" project.

### Step 2 — Start the NEW design chat (Stage 2)
1. claude.ai → open the **"Game Design"** project → **new chat**.
2. Link the folder **`Game design project 4`** (desktop app: add the folder to the chat).
3. Paste this as your first message:

```text
We're starting Stage 2 (fights) of Ninkyō. Read these from the project first: claude/Ninkyo_Handoff_v3_2026-11-09.md, claude/Ninkyo_Stage2_Kickoff_Brief_2026-11-09.md and claude/Ninkyo_GDD_v2.4_2026-11-09.md. My files are in the folder "Game design project 4". The simulation engine is in Simulations/v10_sim (read its HOW_TO_RUN.md). Confirm you understand where we are and what the first step is, then wait for my next message.
```

4. Then bring your **playtest notes** (you, someone else, and the first-time player: time taken, where they got stuck, what they said). The new chat uses them in the Stage 2 decisions.
5. Follow the Stage 2 plan in the kickoff brief: **rule decisions → fight sims → Numbers v13 + GDD v3.0 + Stage 2 Definition of Done + build plan → Claude Code prompts.**

### Step 3 — Claude Code (game code)
- **Nothing to build right now.** Stage 1 is finished and committed (`3c025ae`). Don't start Stage 2 code until the new design chat gives you the first Stage 2 prompt (milestone S1).
- **Optional now, in a NEW Claude Code session** (desktop app → Code tab → folder `ninkyo-game`), to record the playtests:

```text
Read CLAUDE.md. The designer has finished Stage 1 playtests: 3 players (the designer, another player, and a first-time player). Update docs/Stage1_DoD_report.md: add a short "Playtests (Nov 2026)" section with the notes I paste below, and tick the playtest boxes only where my notes show they pass (first-time player finished in 40 minutes or less without help; playthroughs with no crashes, counting each full game). Don't change code or numbers. Commit: "Stage 1 playtest record". My notes:
[paste your notes here: who played, minutes taken, any crash, where they got stuck]
```

- **Every new Stage 2 milestone = a new Claude Code session**, started with: *"Read CLAUDE.md and docs/build-plan.md. We're on milestone S_. Show me your plan before changing anything."*

---

## B. Where things are
**Computer folder:** `Desktop/Game design project 4/`

| Folder | Latest (current) files |
|---|---|
| `Design/` | `Ninkyo_GDD_v2.4_2026-11-09.md` · `Ninkyo_Stage1_Definition_of_Done_v6_2026-11-09.md` · `Ninkyo_CLAUDE_md_v3_2026-11-09.md` · `Ninkyo_Stage2_Kickoff_Brief_2026-11-09.md` · this note · Claude Code prompts R2, R3 |
| `Numbers/` | `Ninkyo_Numbers_v12_2026-11-09.xlsx` + `export_v12/` (game-data.json, test-plans.json) |
| `Simulations/` | `v10_sim/` (simulation copy of the game engine; read `HOW_TO_RUN.md`) · `build_numbers_sheet_v12.py` · `export_game_data_v12.py` · `Ninkyo_Sim_Report_v10.1_2026-11-09.md` · old Python fight sim `fight_sim.py` / `adaptive.py` (v1.x economy, outdated) |
| `ninkyo-game/` | The game (git). Stage 1 done: R2 `d638710`, R3 `e51f6ba`, DoD v6 `3c025ae`. 301 tests pass. |

**Project "Game Design":** copies of every GDD, DoD, CLAUDE.md, report, prompt and handoff.
**Wireframes:** design canvas "Ninkyō Stage 1 Wireframes" (claude.ai artifact DN3wTbcHQSQ1MsaJku92JN).

## C. Where we are (Nov 9)
- **Stage 1 is finished** and playtested by 3 people (the designer, another player and a first-time player).
- **Rules now (GDD v2.4, data v12):**
  - 18 months · start ¥12,000 · first mover ¥11,150 (coin flip)
  - Empty spaces ¥1,500, no guard while empty, land boom 9% · Village/Shops land boom 3%
  - **Village:** −1 Suspicion a month each · **Shops:** +5% income for all your businesses each
  - **Staff on opening** (businesses hire when they open)
  - **Sell** Empty spaces: 3% fee, a sale undoes one boom; sold in the month bought = price paid −3%; no buying after a sale that month; a business started this month can be sold from next month
  - **Convert** businesses: new cost + 25% of old cost, 1 month of demolition
  - **Net Worth** counts Empty spaces at sale value
  - **Gambling den** ¥10,000 / +12 Suspicion
  - **Rival:** fees High 95 / Low 80 · builds or converts only if it can earn for 4 months · staffs first · never sells or dismisses · 2-month cash reserve
- **Balance:** the first mover wins 48.9% with **varied habits** (the only pass/fail check; identical bots have a cliff, info only). Empty spaces all owned ~month 11.7; whole town full ~month 13.
- **Engine = sheet = sims:** the game, the Numbers sheet and the sim copy match exactly (scripted 18-month plans: Honest ¥197,245, Greedy ¥178,294 with a raid in month 16).

## D. Known open points carried into Stage 2
- **Late game:** Empty spaces run out ~month 12; months 13–18 are about converting, staffing, fees, bribes and selling. Fights may be the missing late-game action. Check against the playtest notes.
- **The rival plays safe:** a player keeping only 1 month of cash reserve wins ~81% (8% bankrupt). Fights might punish over-spending; otherwise add a Hard mode later.
- **Fight rules were designed on the old v1.x economy** and must be re-checked (see the kickoff brief).
- Watch from the playtests: did everyone open with an entertainment venue in month 1? Were gambling dens too swingy?

## E. Key decisions to remember
- Payday at the start of the month; spend only cash in hand; only payday can take cash below ¥0 (warning, then Bankrupt at End month).
- Dismiss free gang members (salary back this month). The rival never dismisses and never sells.
- Raids: the most suspicious open (staffed) business, incl. ×1.5 on watched spaces, tie = newest; the block stays as an empty space.
- Stage 3: customer dots become 4 walking character types (GDD §21).

## F. How Tata wants to work
- Show a plan and wait for OK before multi-step work. Ask before big tasks.
- **Never overwrite or delete files: make a new version** (GDD v3.0, Numbers v13…). Keep every file consistent after a decision.
- Never let numbers change silently: change the sheet → re-export → put files in `ninkyo-game/designer-inbox/<milestone>/` → Claude Code moves them in → `npm run balance` (varied habits, 47–53%).
- Simulate in the engine copy (`Simulations/v10_sim`) before handing rules to Claude Code; check the sheet and the engine copy match exactly.
- Challenge ideas and flag risks honestly. Match Tata's language (English / Thai / mix). Plain, concise explanations.
- Prompts for Claude Code must be paste-ready, in a code block, and also saved as a file in `Design/`.
