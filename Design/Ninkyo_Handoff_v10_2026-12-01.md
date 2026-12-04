# Ninkyō 任俠 — Handoff Note v10 (Step 5 decided → S6a build → playtest)
*Dec 1, 2026 · read this first · replaces v9 (kept as history)*

## A. Where we are
- **Game (`ninkyo-game/`, git):** still S5c (`6ed7511`, data v16, GDD v3.3). **S6a is ready to build:** `designer-inbox/S6a/` + prompt `Design/Ninkyo_ClaudeCode_Prompt_S6a_2026-12-01.md`.
- **Decided (Step 5, Exploration Checkpoint 9):**
  - **Takeover from month 13:** attacking an open business, you choose Take it / Just close it. Won → the business is yours (surviving fighters staff it). The rival takes only from **tier 5**.
  - **Olympic contract:** announced month 11; in month 13 pay ¥20,000 → ¥6,000 a month for months 14–18. Both families may take it. Rival takes it when it has the cash; tiers 5–6 save for it.
  - **Hidden free gang members: not adopted** (fewer fights, not more). Parked.
- **Data v17**, **GDD v3.4**, balance targets **v17** (`Simulations/v15_sim/results/balance-targets-v17.json`).
- **Class:** 12/2 playtest milestone submitted (Docs: "Ninkyō — Second Playtest Milestone"). Final playtest **12/9**. No new playtest yet (Tata: hard to get testers; playtest after S6a).

## B. Where things are (`Desktop/Game design project 4/`)
| Folder | Current |
|---|---|
| `Design/` | **GDD v3.4**, prompt **S6a**, Handoff v10, milestone PDF `Ninkyo_Playtest2_Milestone_2026-12-01.pdf` |
| `Numbers/` | **Ninkyo_Numbers_v17_2026-12-01.xlsx** + `export_v17/` |
| `Simulations/` | **`v15_sim/`** (current engine; `HOW_TO_RUN.md`), Checkpoint **9**, `build_numbers_sheet_v17.py`, `export_game_data_v17.py` |

## C. Key findings to remember
- **Plain Takeover snowballs** (first-timers 42% → 1% at tier 3). Only "late + top tiers only" was safe. Bots don't guard harder late; humans will.
- **Selling stays a trap on purpose:** a sale lowers all your land's value and the rival buys the block. No offer fixed that without hurting the seller.
- **Cash:** short until month 13 (¥1–10k), then piles up (¥60–127k by month 18).
- **Package vs v16 (300 games):** first-timers unchanged; designer style −2 to −6 (tier 4 −5); fights +0.1–0.4 at tiers 3–6.
- Sim fixes on (`FIX=1`): `simFixAttackerIncome`, `simFixPostureNW`.

## D. Next steps
1. **S6a in Claude Code** (paste the prompt; check its plan; balance must match v17).
2. **Play it (Tata, 2–3 games)** before 12/9: take a business in month 13+, take the contract, does the late game feel alive? Rank still 4–5?
3. **12/9 final playtest** (class). Questions: GDD §19 Q24–27.
4. Then Stage 3 (art, walking customers, sound, story intro). Parked: hidden info with a scouting action, contested offer.

## E. How Tata works (unchanged)
- Show a plan and wait for OK before multi-step work. Challenge ideas and flag risks.
- Never overwrite: make new versions.
- Numbers flow: sheet → export → `designer-inbox/<milestone>/` + README → Claude Code → `npm run balance`. Simulate before rules.
- Claude Code prompts are paste-ready and saved in `Design/`.
- Match Tata's language (English/Thai mix). Plain and short. Keep the game simple.

## F. First message for the next design chat
```text
We're continuing Ninkyō after Step 5. Read claude/Ninkyo_Handoff_v10_2026-12-01.md from the project first; GDD v3.4 is in my folder "Game design project 4"/Design. The sim engine is Simulations/v15_sim (read its HOW_TO_RUN.md). S6a status: [built / not yet]. Playtest notes: [notes, or "none yet"]. Start by confirming where we are, then show me your plan and wait for my OK.
```
